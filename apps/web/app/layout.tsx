import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BillingKit — Usage-based billing for indie SaaS",
  description: "Meter, quota, and bill your users without the complexity.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#020617", color: "#e2e8f0" }}>
        {children}
      </body>
    </html>
  );
}
