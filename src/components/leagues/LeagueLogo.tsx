import type { LeagueId } from "../../data/leagues/leagues.ts";
import { favoriteLeagues } from "../../data/leagues/favoriteLeagues.ts";
import ThemeSource from "../ui/ThemeSource.tsx";
export function LeagueLogo({ league }: { league: LeagueId }) {
  const config = favoriteLeagues[league];
  return (
    <picture className="league-logo">
      <ThemeSource srcSet={config.logoDark} />
      <img src={config.logo} alt="" loading="lazy" />
    </picture>
  );
}
