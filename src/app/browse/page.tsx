import React, { Suspense } from "react";
import { BrowseView } from "@/components/BrowseView";

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading catalogue...</div>}>
      <BrowseView presetMode="all" />
    </Suspense>
  );
}
