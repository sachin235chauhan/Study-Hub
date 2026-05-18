async function getOverview() {
  // The token is read from a cookie on the server. For the skeleton we simply
  // attempt the request and gracefully degrade so the page renders without auth.
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/analytics/overview`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function Dashboard() {
  const data = await getOverview();
  return (
    <>
      <h2 className="section-title">Dashboard</h2>
      <div className="grid-stats">
        <div className="card">
          <div className="stat-num">{data?.totalPyqs ?? "-"}</div>
          <div className="stat-label">Approved PYQs</div>
        </div>
        <div className="card">
          <div className="stat-num">{data?.pendingPyqs ?? "-"}</div>
          <div className="stat-label">Pending review</div>
        </div>
        <div className="card">
          <div className="stat-num">{data?.totalUsers ?? "-"}</div>
          <div className="stat-label">Total users</div>
        </div>
      </div>

      {!data && (
        <p style={{ color: "var(--muted)", marginTop: 16 }}>
          Sign in as super_admin to load real metrics from the backend.
        </p>
      )}
    </>
  );
}
