"use client";

import { useEffect, useState } from "react";
import { api } from "../../lib/api";

interface PopularSubject { _id: string; downloads: number; count: number }
interface Overview {
  totalPyqs: number;
  pendingPyqs: number;
  totalUsers: number;
  mostDownloaded: { id: string; title: string; downloads: number }[];
  popularSubjects: PopularSubject[];
}

export default function AnalyticsPage() {
  const [data, setData] = useState<Overview | null>(null);

  useEffect(() => {
    api.get<Overview>("/api/analytics/overview").then(setData).catch(() => setData(null));
  }, []);

  return (
    <>
      <h2 className="section-title">Analytics</h2>
      {!data && <p style={{ color: "var(--muted)" }}>Sign in as admin to view analytics.</p>}
      {data && (
        <>
          <div className="grid-stats">
            <div className="card"><div className="stat-num">{data.totalPyqs}</div><div className="stat-label">Approved PYQs</div></div>
            <div className="card"><div className="stat-num">{data.pendingPyqs}</div><div className="stat-label">Pending</div></div>
            <div className="card"><div className="stat-num">{data.totalUsers}</div><div className="stat-label">Users</div></div>
          </div>

          <h3 style={{ marginTop: 24 }}>Most downloaded</h3>
          <div className="card">
            <table>
              <thead><tr><th>Title</th><th>Downloads</th></tr></thead>
              <tbody>
                {data.mostDownloaded.map((p) => (
                  <tr key={p.id}><td>{p.title}</td><td>{p.downloads}</td></tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 style={{ marginTop: 24 }}>Popular subjects</h3>
          <div className="card">
            <table>
              <thead><tr><th>Subject</th><th>Downloads</th><th>Papers</th></tr></thead>
              <tbody>
                {data.popularSubjects.map((s) => (
                  <tr key={s._id}><td>{s._id}</td><td>{s.downloads}</td><td>{s.count}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
