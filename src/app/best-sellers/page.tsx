import React, { Suspense } from "react";
import { BrowseView } from "@/components/BrowseView";

export default function BestSellersPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading best sellers...</div>}>
      <BrowseView presetMode="best-sellers" />
    </Suspense>
  );
}
