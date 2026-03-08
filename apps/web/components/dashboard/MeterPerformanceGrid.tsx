"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, ResponsiveContainer, Tooltip } from "recharts";

interface Meter {
  id: string;
  name: string;
  eventName: string;
  aggregation: string;
  unitLabel?: string;
  createdAt: string;
  recentUsage?: number[];
}

interface ChartDataPoint {
  day: number;
  value: number;
}

export function MeterPerformanceGrid({ meters }: { meters: Meter[] }) {
  if (meters.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Meter Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-500 text-sm py-8 text-center">
            No meters configured yet
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-semibold text-white mb-4">
        Meter Performance
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {meters.map((meter) => {
          const data: ChartDataPoint[] = (
            meter.recentUsage ?? [0, 2, 1, 4, 3, 5, 4]
          ).map((v, i) => ({ day: i, value: v }));
          return (
            <Card key={meter.id}>
              <CardContent className="p-4">
                <div className="mb-3">
                  <p className="font-semibold text-white text-sm">
                    {meter.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {meter.eventName} · {meter.aggregation}
                  </p>
                </div>
                <ResponsiveContainer width="100%" height={60}>
                  <LineChart data={data}>
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#0ea5e9"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#1e293b",
                        border: "1px solid #334155",
                        borderRadius: 6,
                        fontSize: 11,
                      }}
                      labelStyle={{ color: "#94a3b8" }}
                      itemStyle={{ color: "#0ea5e9" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
