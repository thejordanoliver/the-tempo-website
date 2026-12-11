import { loadBundle } from "./helpers/loadBundle.ts";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { test } from "node:test";
import { build } from "esbuild";
await mkdir(".preview/tests", { recursive: true });
const result = await build({
  stdin: {
    contents: `import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import Matchup from './src/components/leagues/PlayoffMatchupCard.tsx';import Bye from './src/components/leagues/PlayoffByeCard.tsx';export const render=(bye,props)=>renderToStaticMarkup(React.createElement(bye?Bye:Matchup,props));`,
    resolveDir: process.cwd(),
  },
  loader: { ".png": "dataurl" },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
  jsx: "automatic",
  packages: "external",
});
await writeFile(".preview/tests/playoffs.mjs", result.outputFiles[0].contents);
const { render } = await loadBundle<{
  render: (bye: boolean, props: object) => string;
}>("../.preview/tests/playoffs.mjs", import.meta.url);
const team = {
  code: "NY",
  seed: 1,
  record: "12-1",
  wins: 4,
  score: 21,
  isWinner: true,
};
export const matchup = {
  headline: "NBA Finals",
  bestOf: 7,
  status: "complete",
  teams: [team, { ...team, code: "SA", isWinner: false, wins: 2 }],
  currentGame: {
    league: "nba",
    state: "in",
    description: "In Progress",
    period: 4,
    clock: "2:15",
    detail: "2:15 - 4th",
  },
};
test("matchups mirror app score, winner, loser and clock treatments", () => {
  const html = render(false, { matchup });
  assert.match(html, /playoff-team winner/);
  assert.match(html, /playoff-team faded/);
  assert.match(html, /4th/);
  assert.match(html, /2:15/);
  assert.doesNotMatch(html, /Game undefined|Game 4|12-1/);
});
test("scheduled cards place records in the trailing value slot", () => {
  const html = render(false, {
    matchup: { ...matchup, status: "scheduled", currentGame: null },
  });
  assert.match(html, /class="playoff-record">12-1/);
  assert.doesNotMatch(html, /playoff-team winner/);
  assert.match(html, /TBD/);
});
test("bye cards use a separate larger logo row with no record or score", () => {
  const html = render(true, { team });
  assert.match(html, /playoff-bye-team/);
  assert.match(html, /BYE/);
  assert.doesNotMatch(html, /playoff-record|playoff-score|12-1/);
  assert.ok(
    html.includes(
      "https://res.cloudinary.com/dm3qtdhag/image/upload/v1781619331/placeholder/team.png",
    ),
  );
});
