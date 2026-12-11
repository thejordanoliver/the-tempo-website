import { loadBundle } from "./helpers/loadBundle.ts";
import type { rosterGroups as rosterGroupsSource } from "../src/components/teams/TeamRoster.tsx";
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdir, writeFile } from "node:fs/promises";
import { build } from "esbuild";
import { decodeRosterResponse } from "../src/data/teams/roster.ts";
await mkdir(".preview/tests", { recursive: true });
const bundle = await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import TeamRoster,{RosterSkeleton,rosterGroups} from './src/components/teams/TeamRoster.tsx';export {rosterGroups};export const render=(props,skeleton=false)=>renderToStaticMarkup(React.createElement(skeleton?RosterSkeleton:TeamRoster,props));`,
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
  jsx: "automatic",
  packages: "external",
  loader: { ".png": "dataurl", ".css": "empty" },
});
await writeFile(".preview/tests/roster.mjs", bundle.outputFiles[0].contents);
const { render, rosterGroups } = await loadBundle<{
  render: (props: object, skeleton?: boolean) => string;
  rosterGroups: typeof rosterGroupsSource;
}>("../.preview/tests/roster.mjs", import.meta.url);
const players = [
  { id: 123, full_name: "Alex Jordan", jersey_number: "0", position: "PG" },
  { id: 124, full_name: "Casey Smith", jersey_number: "12", position: "C" },
];
test("roster player cards retain navigation, names, zero jersey and image fallback", () => {
  const html = render({ data: { players }, league: "nba" });
  assert.match(html, /roster-player-card/);
  assert.match(html, /Alex Jordan/);
  assert.match(html, /#0/);
  assert.match(html, /league=nba/);
  assert.match(html, /id=123/);
  assert.match(html, /data:image\/png/);
  assert.doesNotMatch(html, /<table|Height|Weight|Hometown/);
});
test("flat and legacy sectioned rosters preserve backend player order", () => {
  assert.equal(rosterGroups(players)[0].title, null);
  const sections = [
    { title: "Defense", data: [players[1]] },
    { title: "Offense", data: [players[0]] },
  ];
  assert.deepEqual(
    rosterGroups({ sections, players }).map((group) => group.title),
    ["Defense", "Offense"],
  );
  assert.match(render({ data: { sections }, league: "nfl" }), /Defense/);
});
test("indexed rosters resolve section membership without duplicating players", () => {
  const data = {
    representation: "indexed-v1",
    players,
    sections: [
      { title: "Guards", indices: [0] },
      { title: "Centers", indices: [1] },
    ],
  };
  assert.equal(decodeRosterResponse(data).sections[1].data?.[0].id, 124);
  const html = render({ data, league: "nba" });
  assert.equal((html.match(/roster-player-card/g) || []).length, 2);
  assert.match(html, /Guards/);
  assert.match(html, /Centers/);
});
test("invalid indexed sections show an error instead of the wrong athlete", () => {
  const data = {
    representation: "indexed-v1",
    players,
    sections: [{ title: "Guard", indices: [99] }],
  };
  assert.throws(() => decodeRosterResponse(data), /Invalid roster section/);
  assert.match(render({ data, league: "nba" }), /Couldn’t load roster/);
});
test("empty roster and skeleton mirror app states", () => {
  assert.match(
    render({ data: { players: [], sections: [] }, league: "nba" }),
    /No players found/,
  );
  assert.match(render({}, true), /Loading roster/);
  assert.equal((render({}, true).match(/roster-player-card/g) || []).length, 6);
});
test("missing IDs or jersey numbers never produce broken player links or undefined text", () => {
  const html = render({
    data: [{ full_name: "New Player", jersey_number: null }],
    league: "nba",
  });
  assert.match(html, /New Player/);
  assert.doesNotMatch(html, /href=|#undefined|#null/);
});

test("valid roster headshots render alone without an underlying placeholder", () => {
  const html = render({
    data: [
      {
        id: 123,
        full_name: "Alex Jordan",
        headshot_url: "https://example.test/headshot.png",
      },
    ],
    league: "nba",
  });
  assert.equal((html.match(/<img /g) || []).length, 1);
  assert.match(html, /src="https:\/\/example.test\/headshot.png"/);
  assert.doesNotMatch(html, /data:image/);
});
