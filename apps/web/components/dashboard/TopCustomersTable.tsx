"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Customer {
  customerId: string;
  email?: string;
  meterName?: string;
  usage: number;
  quota: number;
}

function getStatus(
  usage: number,
  quota: number
): { label: string; variant: "success" | "warning" | "danger" } {
  if (quota <= 0) return { label: "No Quota", variant: "success" };
  const pct = usage / quota;
  if (pct > 1) return { label: "Overuse", variant: "danger" };
  if (pct > 0.8) return { label: "Warning", variant: "warning" };
  return { label: "OK", variant: "success" };
}

export function TopCustomersTable({ customers }: { customers: Customer[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Customers</CardTitle>
      </CardHeader>
      <CardContent>
        {customers.length === 0 ? (
          <p className="text-slate-500 text-sm py-8 text-center">
            No customers yet
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left py-3 px-2 text-slate-400 font-medium">
                    Customer ID
                  </th>
                  <th className="text-left py-3 px-2 text-slate-400 font-medium">
                    Meter
                  </th>
                  <th className="text-right py-3 px-2 text-slate-400 font-medium">
                    Usage
                  </th>
                  <th className="text-right py-3 px-2 text-slate-400 font-medium">
                    Quota %
                  </th>
                  <th className="text-right py-3 px-2 text-slate-400 font-medium">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {customers.slice(0, 10).map((c) => {
                  const status = getStatus(c.usage, c.quota);
                  const pct =
                    c.quota > 0
                      ? Math.round((c.usage / c.quota) * 100)
                      : 0;
                  return (
                    <tr
                      key={c.customerId}
                      className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-3 px-2 text-slate-300 font-mono text-xs">
                        {c.customerId}
                      </td>
                      <td className="py-3 px-2 text-slate-300">
                        {c.meterName ?? "—"}
                      </td>
                      <td className="py-3 px-2 text-right text-slate-300">
                        {c.usage.toLocaleString()}
                      </td>
                      <td className="py-3 px-2 text-right text-slate-300">
                        {c.quota > 0 ? `${pct}%` : "—"}
                      </td>
                      <td className="py-3 px-2 text-right">
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
