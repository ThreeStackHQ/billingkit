import { KpiCards } from "./KpiCards";
import { TopCustomersTable } from "./TopCustomersTable";
import { MeterPerformanceGrid } from "./MeterPerformanceGrid";
import { ActiveQuotasPanel } from "./ActiveQuotasPanel";

interface CustomerData {
  customerId: string;
  email?: string;
  meterName?: string;
  usage: number;
  quota: number;
}

interface MeterData {
  id: string;
  name: string;
  eventName: string;
  aggregation: string;
  unitLabel?: string;
  createdAt: string;
  recentUsage?: number[];
}

interface QuotaData {
  id: string;
  customerId: string;
  meterName?: string;
  used: number;
  limit: number;
}

async function fetchData<T>(path: string, fallback: T): Promise<T> {
  try {
    const baseUrl =
      process.env.NEXTAUTH_URL ?? "http://localhost:3000";
    const res = await fetch(`${baseUrl}${path}`, {
      cache: "no-store",
    });
    if (!res.ok) return fallback;
    return res.json() as Promise<T>;
  } catch {
    return fallback;
  }
}

export async function OverviewContent() {
  const [customers, meters, quotas] = await Promise.all([
    fetchData<CustomerData[]>("/api/customers", []),
    fetchData<MeterData[]>("/api/meters", []),
    fetchData<QuotaData[]>("/api/quotas", []),
  ]);

  const overages = customers.filter(
    (c) => c.quota > 0 && c.usage / c.quota > 1
  ).length;

  return (
    <div className="space-y-6">
      <KpiCards
        totalEvents={customers.reduce((s, c) => s + c.usage, 0)}
        activeMeters={meters.length}
        customerCount={customers.length}
        overages={overages}
      />
      <TopCustomersTable customers={customers} />
      <MeterPerformanceGrid meters={meters} />
      <ActiveQuotasPanel quotas={quotas} />
    </div>
  );
}
