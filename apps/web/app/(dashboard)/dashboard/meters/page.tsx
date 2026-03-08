import { Suspense } from "react";
import { MetersContent } from "@/components/dashboard/MetersContent";
import { Skeleton } from "@/components/ui/skeleton";

export default function MetersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Meters</h1>
        <p className="text-slate-400 text-sm mt-1">
          Manage your usage meters and billing configuration
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-96 rounded-xl" />}>
        <MetersContent />
      </Suspense>
    </div>
  );
}
