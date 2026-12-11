import { loadBundle } from "./helpers/loadBundle.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdir, writeFile } from "node:fs/promises";
import { build } from "esbuild";
import {
  filterRecruitCommitments,
  getRecruitRanking,
} from "../src/data/recruiting.ts";
await mkdir(".preview/tests", { recursive: true });
const bundle = await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import RecruitCard from './src/components/recruiting/RecruitCard.tsx';import RecruitingTeamCard from './src/components/recruiting/RecruitingTeamCard.tsx';import {RecruitingResults} from './src/components/recruiting/LeagueRecruiting.tsx';export const render=(name,props)=>renderToStaticMarkup(React.createElement({RecruitCard,RecruitingTeamCard,RecruitingResults}[name],props));`,
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
  jsx: "automatic",
  packages: "external",
  loader: { ".png": "dataurl", ".css": "empty" },
});
await writeFile(
  ".preview/tests/recruiting.mjs",
  bundle.outputFiles[0].contents,
);
const { render } = await loadBundle<{
  render: (name: string, props: object) => string;
}>("../.preview/tests/recruiting.mjs", import.meta.url);
export const recruit = {
  id: 1,
  name: "Alex Jordan",
  position: "QB",
  industry_national_rank: 2,
  industry_position_rank: 1,
  industry_state_rank: 1,
  industry_stars: 5,
  industry_rating: 99.5,
  national_rank: 100,
  stars: 3,
  score: 70,
  high_school: "Central High",
  height: "6-3",
  weight: 210,
  is_committed: true,
  committed_team_id: 333,
  committed_team_name: "Alabama",
};
test("recruit cards use industry rankings, stars and app commitment hierarchy", () => {
  const html = render("RecruitCard", { recruit, league: "cfb" });
  assert.match(html, /#2/);
  assert.match(html, /99.5/);
  assert.match(html, /COMMITTED/);
  assert.match(html, /210 lbs/);
  assert.doesNotMatch(html, /#100/);
  assert.match(html, /5 of 5 stars/);
  const unrated = render("RecruitCard", {
    recruit: { id: 3, name: "New Recruit" },
    league: "mcbb",
  });
  assert.match(unrated, /Unrated/);
  assert.match(unrated, /High school unavailable/);
});
test("team filters include commitments, never predictions for other schools", () => {
  assert.equal(
    filterRecruitCommitments(
      [
        recruit,
        { ...recruit, id: 2, is_committed: false, predicted_team_id: 333 },
      ],
      { id: 333 },
    ).length,
    1,
  );
  assert.equal(getRecruitRanking(recruit, "industry").national, 2);
});
test("results sort by industry rank, search schools and filter commitments", () => {
  const other = {
    ...recruit,
    id: 2,
    name: "Blake Smith",
    industry_national_rank: 1,
    is_committed: false,
    committed_team_id: null,
  };
  const sorted = render("RecruitingResults", {
    data: [recruit, other],
    view: "recruits",
    league: "cfb",
  });
  assert.ok(sorted.indexOf("Blake Smith") < sorted.indexOf("Alex Jordan"));
  const filtered = render("RecruitingResults", {
    data: [recruit, other],
    view: "recruits",
    league: "cfb",
    team: { id: 333 },
  });
  assert.match(filtered, /Alex Jordan/);
  assert.doesNotMatch(filtered, /Blake Smith/);
  assert.match(
    render("RecruitingResults", {
      data: [recruit],
      view: "recruits",
      league: "mcbb",
      query: "missing",
    }),
    /No results match/,
  );
});
test("team class cards show points, rank movement, commitments and star totals", () => {
  const html = render("RecruitingTeamCard", {
    league: "cfb",
    item: {
      team_id: 333,
      team_name: "Alabama",
      rank: 2,
      previous_rank: 4,
      points: 299,
      total_commits: 20,
      five_stars: 3,
      four_stars: 10,
      three_stars: 7,
      average_rating: 93.5,
    },
  });
  assert.match(html, /Up/);
  assert.match(html, /299.00 points/);
  assert.match(html, /93.50/);
  assert.match(html, /Commits/);
});
