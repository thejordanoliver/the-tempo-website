import type { EntityId, ScoreValue, TeamIdentity } from "./sports.ts";

export interface AwardRow {
  id?: EntityId;
  season?: ScoreValue;
  awardType?: string;
  playerName?: string;
  player_name?: string;
  coach?: string;
  school?: string;
  awardTeam?: TeamIdentity;
  team?: TeamIdentity;
  totalAwards?: ScoreValue;
  uniquePlayers?: ScoreValue;
  totalChampionships?: ScoreValue;
  champion?: string;
  selector?: string;
  notes?: ScoreValue;
}

export type AwardsResponse =
  | AwardRow[]
  | {
      success?: boolean;
      data?: AwardRow[];
      seasons?: AwardRow[];
      topChampions?: AwardRow[];
      champions?: AwardRow[];
      [category: string]: AwardRow[] | boolean | undefined;
    };

export interface ArchiveEntry {
  key: string;
  name: string;
  detail?: string;
  team?: TeamIdentity;
  value: string;
}
