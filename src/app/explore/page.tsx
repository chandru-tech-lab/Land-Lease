import { Suspense } from "react";
import { ExploreClient } from "@/components/ExploreClient";

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
          Loading land marketplace...
        </div>
      }
    >
      <ExploreClient />
    </Suspense>
  );
}
