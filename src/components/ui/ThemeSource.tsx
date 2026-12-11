import type { ComponentPropsWithoutRef } from "react";
import { useSyncExternalStore } from "react";

import { subscribeTheme, getResolvedTheme } from "../../app/theme.ts";
export default function ThemeSource(
  props: Omit<ComponentPropsWithoutRef<"source">, "srcSet"> & {
    srcSet?: string | null;
  },
) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getResolvedTheme,
    () => "system" as const,
  );
  return (
    <source
      {...props}
      srcSet={props.srcSet ?? undefined}
      media={
        theme === "system"
          ? "(prefers-color-scheme: dark)"
          : theme === "dark"
            ? "all"
            : "not all"
      }
    />
  );
}
