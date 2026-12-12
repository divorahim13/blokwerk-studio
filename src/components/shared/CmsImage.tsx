"use client";

import { useEffect, useState } from "react";
import { resolveLocalMediaDataUrl } from "@/lib/clientAssetStore";

interface CmsImageProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * Renders public or studio-uploaded CMS media resiliently.
 * If an asset URL `/api/assets/<id>` was uploaded in a different stateless lambda,
 * transparently resolves the browser-cached optimized image so custom photos never break.
 */
export function CmsImage({ src, alt, className = "" }: CmsImageProps) {
  const [resolvedSrc, setResolvedSrc] = useState<string>(src);

  useEffect(() => {
    setResolvedSrc(src);
  }, [src]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolvedSrc}
      alt={alt}
      onError={() => {
        const localFallback = resolveLocalMediaDataUrl(src);
        if (localFallback && resolvedSrc !== localFallback) {
          setResolvedSrc(localFallback);
        }
      }}
      className={className}
    />
  );
}
