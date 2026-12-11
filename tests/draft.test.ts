import { loadBundle } from "./helpers/loadBundle.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdir, writeFile } from "node:fs/promises";
import { build } from "esbuild";
import {
  currentDraftPick,
  draftPickStatus,
  filterDraftPicks,
  getDefaultDraftYear,
  draftPosition,
} from "../src/data/leagues/draft.ts";
await mkdir(".preview/tests", { recursive: true });
const bundle = await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import DraftList from './src/components/leagues/DraftList.tsx';import DraftProspectBoard from './src/components/leagues/DraftProspectBoard.tsx';import DraftNews from './src/components/leagues/DraftNews.tsx';export const render=(name,props)=>renderToStaticMarkup(React.createElement({DraftList,DraftProspectBoard,DraftNews}[name],props));`,
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
  jsx: "automatic",
  packages: "external",
  loader: { ".png": "dataurl", ".css": "empty" },
});
await writeFile(".preview/tests/draft.mjs", bundle.outputFiles[0].contents);
const { render } = await loadBundle<{
  render: (name: string, props: object) => string;
}>("../.preview/tests/draft.mjs", import.meta.url);
const picks = [
  {
    overall: 1,
    pick: 1,
    round: 1,
    teamId: "1",
    status: "SELECTION_MADE",
    athlete: {
      name: "Alex Jordan",
      positionId: "1",
      college: "Alabama",
      height: "6-3",
      weight: "210 lbs",
    },
  },
  {
    overall: 2,
    pick: 2,
    round: 1,
    teamId: "2",
    status: "ON_THE_CLOCK",
    athlete: null,
  },
  {
    overall: 3,
    pick: 1,
    round: 2,
    teamId: "1",
    status: "PICK_IS_IN",
    athlete: null,
  },
];
const data = {
  picks,
  teams: [
    { id: "1", name: "Atlanta" },
    { id: "2", name: "Boston" },
  ],
  current: { pickId: 2 },
};
test("pick cards preserve app status hierarchy, overall badge and selection details", () => {
  const html = render("DraftList", { data, league: "nba" });
  assert.match(html, /Alex Jordan/);
  assert.match(html, /OVERALL/);
  assert.match(html, /ON THE CLOCK/);
  assert.match(html, /PICK IS IN/);
  assert.match(html, /Alabama/);
  assert.doesNotMatch(html, /Selection pending/);
  assert.equal(draftPickStatus(picks[2], 3), "PICK IS IN");
});
test("round, team and player/position searches compose without mutating picks", () => {
  assert.equal(
    filterDraftPicks(data, { team: "1", round: "2", league: "nba" }).length,
    1,
  );
  assert.equal(
    filterDraftPicks(data, { search: "PG", league: "wnba" }).length,
    1,
  );
  assert.equal(
    filterDraftPicks(data, { search: "boston", league: "nba" })[0].overall,
    2,
  );
  assert.equal(data.picks.length, 3);
  assert.equal(currentDraftPick(data), 2);
  assert.equal(draftPosition({ positionId: "1" }, "wnba"), "PG");
});
test("draft defaults follow NFL and NBA draft months", () => {
  assert.equal(getDefaultDraftYear("nfl", new Date(2026, 0, 5)), 2025);
  assert.equal(getDefaultDraftYear("nfl", new Date(2026, 3, 5)), 2026);
  assert.equal(getDefaultDraftYear("nba", new Date(2026, 4, 5)), 2025);
  assert.equal(getDefaultDraftYear("nba", new Date(2026, 5, 5)), 2026);
});
test("board supports structured prospects, ranks and missing historical data", () => {
  const prospect = {
    id: 1,
    displayName: "Taylor Smith",
    position: { abbreviation: "PG" },
    team: { shortDisplayName: "Duke" },
    attributes: [{ abbreviation: "OVR RK", displayValue: "1" }],
    link: "javascript:alert(1)",
  };
  const html = render("DraftProspectBoard", {
    league: "nba",
    current: {
      pickId: 2,
      bestAvailable: prospect,
      bestFit: prospect,
      bestAvailablePicks: [prospect],
    },
    isLive: true,
  });
  assert.match(html, /Best Available Picks/);
  assert.match(html, /Best Fit/);
  assert.match(html, /Taylor Smith/);
  assert.match(html, /OVR RK/);
  assert.doesNotMatch(html, /href="javascript/);
  assert.match(
    render("DraftProspectBoard", { current: {}, league: "nba" }),
    /Draft board unavailable/,
  );
});
test("news displays plain headline text and handles empty drafts", () => {
  const html = render("DraftNews", {
    items: [
      { id: 1, title: "<b>Pick update</b>", timestamp: "2026-12-07T12:00:00Z" },
    ],
  });
  assert.match(html, /&lt;b&gt;/);
  assert.match(render("DraftNews", { items: [] }), /No draft news/);
});
