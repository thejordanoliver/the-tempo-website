import type { EntityId, ScoreValue, TeamIdentity } from "./sports.ts";

export interface DraftAthlete {
  id?: EntityId;
  name?: string;
  position?: {
    id?: EntityId;
    displayName?: string;
    abbreviation?: string;
    name?: string;
  };
  positionId?: EntityId;
  college?: string;
  height?: ScoreValue;
  weight?: ScoreValue;
}

export interface DraftProspect extends DraftAthlete {
  displayName?: string;
  headshot?: string | { href?: string };
  displayHeight?: string;
  displayWeight?: string;
  link?: string;
  team?: { shortDisplayName?: string; location?: string; name?: string };
  attributes?: {
    name?: string;
    abbreviation?: string;
    displayName?: string;
    label?: string;
    abbr?: string;
    displayValue?: ScoreValue;
    value?: ScoreValue;
  }[];
}

export interface DraftPick {
  overall?: EntityId;
  teamId?: EntityId;
  round: number;
  pick?: number;
  athlete?: (DraftAthlete & { headshot?: string }) | null;
  status?: string;
  traded?: boolean;
  tradeNote?: string;
}

export interface CurrentDraft {
  pickId?: EntityId;
  next?: EntityId;
  bestAvailable?: DraftProspect;
  bestFit?: DraftProspect;
  bestAvailablePicks?: DraftProspect[];
}

export interface DraftNewsItem {
  id?: EntityId;
  title?: string;
  headline?: string;
  timestamp?: string;
}

export interface DraftResponse {
  current?: CurrentDraft;
  picks?: DraftPick[];
  teams?: TeamIdentity[];
  isLive?: boolean;
  isComplete?: boolean;
  breakingNews?: DraftNewsItem[];
  displayName?: string;
  status?: { label?: string };
}
