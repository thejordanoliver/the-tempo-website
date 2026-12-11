import type { EntityId, ScoreValue, TeamIdentity } from "./sports.ts";

export interface Standing extends TeamIdentity {
  team?: TeamIdentity;
  wins?: ScoreValue;
  losses?: ScoreValue;
  otLosses?: ScoreValue;
  winPercent?: ScoreValue;
  points?: ScoreValue;
  ties?: ScoreValue;
  streak?: string;
  confOverall?: string;
  overall?: string;
  homeOverall?: string;
  awayOverall?: string;
  stats?: {
    name: string;
    label?: string;
    displayValue?: ScoreValue;
    value?: ScoreValue;
  }[];
}

export interface StandingsGroup {
  id?: EntityId;
  name?: string;
  shortName?: string;
  standings?: Standing[];
  teams?: Standing[];
  divisions?: StandingsGroup[];
  children?: StandingsGroup[];
}

export interface StandingsResponse {
  standings?: Standing[];
  conferences?: StandingsGroup[];
  groups?: StandingsGroup[];
  seasonDisplayName?: string;
}

export interface PollRanking {
  type?: string;
  name?: string;
  shortName?: string;
  date?: string;
  ranks?: {
    current?: number;
    team?: TeamIdentity;
    recordSummary?: string;
    points?: ScoreValue;
  }[];
}

export interface RankingsResponse {
  rankings?: PollRanking[] | { all?: PollRanking[] };
}
