export default function Home() {
  return (
    <main style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", gap: 16 }}>
      <h1 style={{ fontSize: 40, fontWeight: 700, color: "#f8fafc" }}>⚡ BillingKit</h1>
      <p style={{ color: "#94a3b8", fontSize: 18 }}>Usage-based billing & metering for indie SaaS</p>
      <a href="/login" style={{ background: "#0ea5e9", color: "#fff", padding: "12px 24px", borderRadius: 8, textDecoration: "none", fontWeight: 600 }}>
        Get Started →
      </a>
    </main>
  );
}
