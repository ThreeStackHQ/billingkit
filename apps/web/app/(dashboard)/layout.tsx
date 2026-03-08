import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <DashboardSidebar userEmail={session.user.email ?? ""} />
      <div className="md:pl-64">
        <main className="pt-14 md:pt-0 p-6 min-h-screen">{children}</main>
      </div>
    </div>
  );
}
