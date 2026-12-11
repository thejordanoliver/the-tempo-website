import type { Conference } from "../../data/leagues/conferences.ts";
import { conferenceIdentity } from "../../data/leagues/conferences.ts";
import { Image } from "../ui/Image.tsx";
import ThemeSource from "../ui/ThemeSource.tsx";
export default function ConferenceBadge({
  conference,
  league,
}: {
  conference: Conference;
  league: string;
}) {
  const item = conferenceIdentity(conference, league);
  if (!item) return null;
  return (
    <span className="team-conference">
      {item.logo && (
        <picture>
          <ThemeSource srcSet={item.logoDark} />
          <Image src={item.logo} alt="" />
        </picture>
      )}
      <span>{item.shortName}</span>
    </span>
  );
}
