import type { ComponentPropsWithoutRef } from "react";
import type { TeamIdentity } from "../../types/sports.ts";
import { useSyncExternalStore } from "react";
import { getResolvedTheme, subscribeTheme } from "../../app/theme.ts";
import { teamIdentity, teamLogoSource } from "../../data/teams/teamIdentity.ts";
import { Image } from "../ui/Image.tsx";
export default function TeamLogo({
  team,
  league,
  alt = "",
  forceDark = false,
  ...props
}: Omit<ComponentPropsWithoutRef<"img">, "src"> & {
  team?: TeamIdentity | null;
  league: string;
  forceDark?: boolean;
}) {
  const identity = teamIdentity(team, league);
  const theme = useSyncExternalStore(
    subscribeTheme,
    getResolvedTheme,
    () => "system" as const,
  );
  return (
    <picture className="team-logo">
      <Image
        src={teamLogoSource(identity, theme, forceDark)}
        alt={alt}
        {...props}
      />
    </picture>
  );
}
