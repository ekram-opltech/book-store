import React, { Suspense } from "react";
import { BrowseView } from "@/components/BrowseView";

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading search results...</div>}>
      <BrowseView presetMode="all" />
    </Suspense>
  );
}
