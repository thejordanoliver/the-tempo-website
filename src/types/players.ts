import type { EntityId, ScoreValue, TeamIdentity } from "./sports.ts";
import type { SeasonStatistics } from "../data/players/players.ts";

export interface PlayerProfileData {
  full_name?: string;
  first_name?: string;
  last_name?: string;
  short_name?: string;
  team_id?: EntityId;
  headshot_url?: string;
  nickname?: string;
  position?: string;
  jersey_number?: ScoreValue;
  flag_url?: string;
  draft_year?: ScoreValue;
  draft_round?: ScoreValue;
  draft_number?: ScoreValue;
  height?: ScoreValue;
  weight?: ScoreValue;
  birth_date?: string;
  birth_display?: string;
  college?: string;
  experience_display?: string;
  experience?: ScoreValue;
  weight_class_text?: string;
  weight_class_short_name?: string;
  citizenship?: string;
  reach?: ScoreValue;
  stance_text?: string;
  association_name?: string;
  style_text?: string;
  awards?: string[];
  accolades?: { accolade_name?: string }[];
}

export interface PlayerSeason extends SeasonStatistics {
  team?: TeamIdentity;
  team_id?: EntityId;
  team_slug?: string;
  display_season?: string;
  season?: ScoreValue;
}

export interface PlayerStatsResponse {
  league?: string;
  seasons?: PlayerSeason[];
  collegeStats?: PlayerStatsResponse;
}

interface Option {
  value: ScoreValue;
  label: string;
}

export interface GameLogResponse {
  season?: ScoreValue;
  seasons?: Option[];
  category?: string;
  categories?: Option[];
  columns?: { key: string; label: string }[];
  games?: {
    date?: string;
    location?: string;
    opponent?: TeamIdentity;
    result?: string;
    score?: string;
    stats?: Record<string, ScoreValue>;
  }[];
}

export interface FightHistoryResponse {
  careerStats?: {
    key: string;
    description?: string;
    label: string;
    value?: ScoreValue;
  }[];
  fights?: {
    date?: string;
    eventName?: string;
    eventShortName?: string;
    opponent?: TeamIdentity;
    result?: string;
    method?: string;
    round?: ScoreValue;
    time?: string;
  }[];
}
