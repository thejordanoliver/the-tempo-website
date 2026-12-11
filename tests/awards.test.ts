import { loadBundle } from "./helpers/loadBundle.ts";
import type { awardArchiveData as awardArchiveDataSource } from "../src/components/awards/LeagueAwards.tsx";
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdir, writeFile } from "node:fs/promises";
import { build } from "esbuild";
import { rankAwardSchools } from "../src/data/leagues/awardEntries.ts";
import { AWARD_CONFIG } from "../src/data/leagues/awardConfig.ts";
await mkdir(".preview/tests", { recursive: true });
const bundle = await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import {AwardResults,awardArchiveData} from './src/components/awards/LeagueAwards.tsx';export {awardArchiveData};export const render=props=>renderToStaticMarkup(React.createElement(AwardResults,props));`,
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
  jsx: "automatic",
  packages: "external",
  loader: { ".png": "dataurl", ".css": "empty" },
});
await writeFile(".preview/tests/awards.mjs", bundle.outputFiles[0].contents);
const { render, awardArchiveData } = await loadBundle<{
  render: (props: object) => string;
  awardArchiveData: typeof awardArchiveDataSource;
}>("../.preview/tests/awards.mjs", import.meta.url);
test("player award archive shows all seasons for only the selected award", () => {
  const data = {
    mvp: [
      {
        id: 1,
        playerName: "Alex Jordan",
        season: 2025,
        awardTeam: { name: "New York" },
      },
      { id: 2, player_name: "Taylor Smith", season: 2024 },
    ],
    coy: [{ id: 3, coach: "Coach Lee", season: 2025 }],
  };
  const html = render({
    data,
    view: "players",
    category: "mvp",
    league: "nba",
  });
  assert.match(html, /Alex Jordan/);
  assert.match(html, /Taylor Smith/);
  assert.match(html, /New York/);
  assert.match(html, /2024/);
  assert.doesNotMatch(html, /Coach Lee/);
  assert.match(
    render({ data, view: "players", category: "coy", league: "nba" }),
    /Coach Lee/,
  );
});
test("success envelope retains winner, school and award identity", () => {
  const result = awardArchiveData(
    {
      success: true,
      data: [
        {
          id: 1,
          awardType: "heisman",
          playerName: "Alex Jordan",
          school: "Alabama",
          season: 2025,
        },
      ],
    },
    "players",
    "heisman",
    "cfb",
  );
  assert.equal(result.entries[0].name, "Alex Jordan");
  assert.equal(result.entries[0].detail, "Alabama");
});
test("school awards deduplicate teams and rank them without summing snapshots", () => {
  const rows = [
    { team: { id: 1, name: "Alabama" }, totalAwards: 3 },
    { team: { id: 2, name: "Auburn" }, totalAwards: 2 },
    { team: { id: 1, name: "Alabama" }, totalAwards: 4 },
  ];
  assert.deepEqual(
    rankAwardSchools(rows).map((row) => row.totalAwards),
    [4, 2],
  );
  const result = awardArchiveData(rows, "teams", "heisman", "cfb");
  assert.equal(result.leaders.length, 2);
  assert.equal(result.entries[0].value, "4");
  assert.match(
    render({ data: rows, view: "teams", category: "heisman", league: "cfb" }),
    /Most awards/,
  );
});
test("championship archive preserves Super Bowl notes and leaders fallback", () => {
  const data = {
    seasons: [
      { id: 1, season: 2025, notes: "LX", team: { id: 1, name: "Buffalo" } },
    ],
    champions: [{ team: { id: 1, name: "Buffalo" }, totalChampionships: 2 }],
  };
  const result = awardArchiveData(data, "champions", undefined, "nfl");
  assert.equal(result.entries[0].detail, "Super Bowl LX");
  assert.equal(result.leaders[0].value, 2);
  assert.match(
    render({ data, view: "champions", league: "nfl" }),
    /Super Bowl LX/,
  );
});
test("empty award categories and championship archives have appropriate states", () => {
  assert.match(
    render({ data: {}, view: "players", category: "mvp", league: "nba" }),
    /No winners recorded/,
  );
  assert.match(
    render({ data: [], view: "teams", category: "heisman", league: "cfb" }),
    /No teams have recorded/,
  );
  assert.match(
    render({ data: {}, view: "champions", league: "nba" }),
    /No championships recorded/,
  );
});
test("award options mirror professional and college app categories", () => {
  assert.equal(AWARD_CONFIG.nba[0].value, "mvp");
  assert.ok(AWARD_CONFIG.cfb.some((award) => award.value === "heisman"));
  assert.ok(AWARD_CONFIG.wcbb.some((award) => award.value === "mcclain"));
});
