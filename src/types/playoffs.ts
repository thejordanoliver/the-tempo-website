import type { EntityId, ScoreValue, TeamIdentity } from "./sports.ts";

export interface PlayoffTeam extends TeamIdentity {
  alt_id?: EntityId;
  league?: string;
  nextSeriesId?: EntityId;
  isWinner?: boolean;
  wins?: number;
  seed?: ScoreValue;
}

export interface PlayoffSituation {
  onFirst?: boolean;
  onSecond?: boolean;
  onThird?: boolean;
  outs?: number;
  downDistance?: string;
}

export interface PlayoffGame {
  league?: string;
  date?: string;
  description?: string;
  detail?: string;
  period?: number;
  state?: string;
  clock?: ScoreValue;
  broadcasts?: string[];
  situation?: PlayoffSituation;
}

export interface PlayoffMatchup {
  id?: EntityId;
  nextSeriesId?: EntityId;
  league?: string;
  name?: string;
  headline?: string;
  status?: string;
  bestOf?: number;
  teams: PlayoffTeam[];
  currentGame?: PlayoffGame;
}

export interface PlayoffRound {
  id?: EntityId;
  name?: string;
  order: number;
  matchups: PlayoffMatchup[];
  byeTeams?: (PlayoffTeam | null)[];
}
