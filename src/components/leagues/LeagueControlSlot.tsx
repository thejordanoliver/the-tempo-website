import type { ReactNode } from "react";
import { useEffect, useState } from "react";

import { createPortal } from "react-dom";
export default function LeagueControlSlot({
  children,
}: {
  children: ReactNode;
}) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setTarget(document.getElementById("league-extra-controls"));
  }, []);
  return target ? createPortal(children, target) : children;
}
