import React, { Suspense } from "react";
import { BrowseView } from "@/components/BrowseView";

export default function NewArrivalsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading new arrivals...</div>}>
      <BrowseView presetMode="new-arrivals" />
    </Suspense>
  );
}
