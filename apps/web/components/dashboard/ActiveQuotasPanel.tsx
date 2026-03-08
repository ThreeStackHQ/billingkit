"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Quota {
  id: string;
  customerId: string;
  meterName?: string;
  used: number;
  limit: number;
}

export function ActiveQuotasPanel({ quotas }: { quotas: Quota[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Quotas</CardTitle>
      </CardHeader>
      <CardContent>
        {quotas.length === 0 ? (
          <p className="text-slate-500 text-sm py-8 text-center">
            No active quotas
          </p>
        ) : (
          <div className="space-y-4">
            {quotas.map((q) => {
              const pct =
                q.limit > 0
                  ? Math.min(Math.round((q.used / q.limit) * 100), 100)
                  : 0;
              const barColor =
                pct > 100
                  ? "bg-red-500"
                  : pct > 80
                  ? "bg-amber-500"
                  : "bg-sky-500";
              return (
                <div key={q.id}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-300 font-mono">
                      {q.customerId}
                    </span>
                    <span className="text-slate-400">
                      {q.meterName ? `${q.meterName} · ` : ""}
                      {q.used}/{q.limit} ({pct}%)
                    </span>
                  </div>
                  <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full transition-all ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
