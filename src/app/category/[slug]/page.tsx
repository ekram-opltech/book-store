import React, { Suspense } from "react";
import { BrowseView } from "@/components/BrowseView";

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading category...</div>}>
      <BrowseView presetMode="all" presetCategorySlug={slug} />
    </Suspense>
  );
}
