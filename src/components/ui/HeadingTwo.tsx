import type { ReactNode } from "react";
import "../games/GameSections.css";
export default function HeadingTwo({ children }: { children: ReactNode }) {
  return <h2 className="heading-two">{children}</h2>;
}
