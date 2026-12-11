import type { ComponentPropsWithoutRef } from "react";
import type { EntityId } from "../../types/sports.ts";
import { Link } from "../../app/router.tsx";
import { playerHref } from "../../data/players/players.ts";
export default function PlayerLink({
  league,
  id,
  children,
  ...props
}: Omit<ComponentPropsWithoutRef<"a">, "href" | "id"> & {
  league: string;
  id?: EntityId | null;
}) {
  const to = playerHref(league, id);
  return to ? (
    <Link to={to} {...props}>
      {children}
    </Link>
  ) : (
    <span {...props}>{children}</span>
  );
}
