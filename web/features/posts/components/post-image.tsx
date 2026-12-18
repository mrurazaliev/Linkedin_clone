"use client";

import { useEffect, useRef, useState } from "react";

// full-width picture under the text; a broken link hides itself so the card still looks fine
export function PostImage({ src }: { src: string }) {
  const [broken, setBroken] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  // an image that failed before React started on the page never fires onError, so check once after start
  useEffect(() => {
    if (img.current?.complete && img.current.naturalWidth === 0) setBroken(true);
  }, []);

  if (broken) return null;
  // eslint-disable-next-line @next/next/no-img-element -- any host, no next/image config
  return <img ref={img} src={src} alt="" loading="lazy" className="mt-1 max-h-[600px] w-full bg-muted object-cover" onError={() => setBroken(true)} />;
}
