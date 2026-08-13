"use client";

import dynamic from "next/dynamic";

export const MapWrapper = dynamic(() => import("./MapComponent"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[350px] md:min-h-0 bg-neutral-bg border border-neutral-border rounded-3xl flex items-center justify-center text-xs text-neutral-light font-bold">
      Loading listings map...
    </div>
  ),
});

export default MapWrapper;
