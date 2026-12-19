"use client";

import { useEffect, useRef, useState } from "react";

export function PostImage({ src }: { src: string }) {
  const [broken, setBroken] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (img.current?.complete && img.current.naturalWidth === 0) setBroken(true);
  }, []);

  if (broken) return null;
  return <img ref={img} src={src} alt="" loading="lazy" className="mt-1 max-h-[600px] w-full bg-muted object-cover" onError={() => setBroken(true)} />;
}
