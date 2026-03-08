"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Customer {
  id: string;
  customerId: string;
  email: string;
  createdAt: string;
  eventCount?: number;
  quota?: number;
  usage?: number;
}

function getStatusVariant(
  usage: number,
  quota: number
): "success" | "warning" | "danger" {
  if (quota <= 0) return "success";
  const pct = usage / quota;
  if (pct > 1) return "danger";
  if (pct > 0.8) return "warning";
  return "success";
}

function getStatusLabel(
  variant: "success" | "warning" | "danger"
): string {
  if (variant === "danger") return "Overuse";
  if (variant === "warning") return "Warning";
  return "OK";
}

export function CustomersContent() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Customer | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/customers");
      if (res.ok) {
        const data = (await res.json()) as Customer[];
        setCustomers(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>All Customers</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-slate-500 text-sm py-8 text-center">
              Loading...
            </p>
          ) : customers.length === 0 ? (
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
                      Email
                    </th>
                    <th className="text-left py-3 px-2 text-slate-400 font-medium">
                      Created
                    </th>
                    <th className="text-right py-3 px-2 text-slate-400 font-medium">
                      Events
                    </th>
                    <th className="text-right py-3 px-2 text-slate-400 font-medium">
                      Status
                    </th>
                    <th className="text-right py-3 px-2 text-slate-400 font-medium">
                      Detail
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => {
                    const variant = getStatusVariant(
                      c.usage ?? 0,
                      c.quota ?? 0
                    );
                    return (
                      <tr
                        key={c.id}
                        className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="py-3 px-2 font-mono text-xs text-slate-300">
                          {c.customerId}
                        </td>
                        <td className="py-3 px-2 text-slate-300">{c.email}</td>
                        <td className="py-3 px-2 text-slate-400 text-xs">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-2 text-right text-slate-300">
                          {(c.eventCount ?? 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-2 text-right">
                          <Badge variant={variant}>
                            {getStatusLabel(variant)}
                          </Badge>
                        </td>
                        <td className="py-3 px-2 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelected(c)}
                          >
                            View
                          </Button>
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

      {/* Customer detail drawer */}
      <Dialog
        open={!!selected}
        onOpenChange={(o) => {
          if (!o) setSelected(null);
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Customer: {selected?.customerId}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-6 mt-2">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <p className="text-slate-400 text-xs uppercase tracking-wide">
                    Email
                  </p>
                  <p className="text-white">{selected.email}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-slate-400 text-xs uppercase tracking-wide">
                    Created
                  </p>
                  <p className="text-white">
                    {new Date(selected.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-slate-400 text-xs uppercase tracking-wide">
                    Total Events
                  </p>
                  <p className="text-white">
                    {(selected.eventCount ?? 0).toLocaleString()}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-slate-400 text-xs uppercase tracking-wide">
                    Quota Usage
                  </p>
                  <p className="text-white">
                    {selected.usage ?? 0} /{" "}
                    {selected.quota && selected.quota > 0
                      ? selected.quota
                      : "∞"}
                  </p>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-300 mb-3">
                  Usage History
                </h3>
                <div className="bg-slate-800/50 rounded-lg p-6 border border-slate-700/50">
                  <p className="text-slate-500 text-xs text-center">
                    No usage history available
                  </p>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-300 mb-3">
                  Current Quotas
                </h3>
                <div className="bg-slate-800/50 rounded-lg p-6 border border-slate-700/50">
                  <p className="text-slate-500 text-xs text-center">
                    No active quotas
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
