import { Card, CardContent } from "@/components/ui/card";
import { Activity, Gauge, Users, AlertTriangle } from "lucide-react";

interface KpiCardsProps {
  totalEvents: number;
  activeMeters: number;
  customerCount: number;
  overages: number;
}

export function KpiCards({
  totalEvents,
  activeMeters,
  customerCount,
  overages,
}: KpiCardsProps) {
  const cards = [
    {
      label: "Total Events Today",
      value: totalEvents.toLocaleString(),
      icon: Activity,
      color: "text-sky-400",
      bg: "bg-sky-500/10",
    },
    {
      label: "Active Meters",
      value: activeMeters.toString(),
      icon: Gauge,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Customers",
      value: customerCount.toString(),
      icon: Users,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    {
      label: "Overages",
      value: overages.toString(),
      icon: AlertTriangle,
      color: "text-red-400",
      bg: "bg-red-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">
                  {card.label}
                </p>
                <p className="text-2xl font-bold text-white mt-1">{card.value}</p>
              </div>
              <div className={`p-3 rounded-xl ${card.bg}`}>
                <card.icon className={`h-5 w-5 ${card.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
