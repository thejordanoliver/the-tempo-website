import type { ComponentPropsWithoutRef } from "react";
import { useEffect, useState } from "react";

import { safeURL } from "../../utils/urls.ts";
export function Image({
  src,
  alt = "",
  ...props
}: Omit<ComponentPropsWithoutRef<"img">, "src"> & { src?: string | null }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const url = safeURL(src);
  return !url || failed ? null : (
    <img
      {...props}
      src={url}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
