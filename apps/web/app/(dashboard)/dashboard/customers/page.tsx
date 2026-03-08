import { Suspense } from "react";
import { CustomersContent } from "@/components/dashboard/CustomersContent";
import { Skeleton } from "@/components/ui/skeleton";

export default function CustomersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Customers</h1>
        <p className="text-slate-400 text-sm mt-1">
          View and manage your customers
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-96 rounded-xl" />}>
        <CustomersContent />
      </Suspense>
    </div>
  );
}
