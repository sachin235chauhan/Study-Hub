"use client";

import { useEffect, useState } from "react";
import { api } from "../../../lib/api";

interface PYQ {
  id: string;
  title: string;
  course: string;
  branch: string;
  semester: number;
  year: number;
  fileUrl: string;
  status: "pending" | "approved" | "rejected";
}

interface PyqList {
  items: PYQ[];
  total: number;
}

export default function PendingPyqs() {
  const [items, setItems] = useState<PYQ[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    try {
      const data = await api.get<PyqList>("/api/pyqs?status=pending&limit=100");
      setItems(data.items);
    } catch {
      setItems([]);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function decide(id: string, status: "approved" | "rejected") {
    setBusyId(id);
    try {
      await api.patch(`/api/pyqs/${id}/status`, { status });
      setItems((prev) => prev.filter((p) => p.id !== id));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <h2 className="section-title">Pending PYQs</h2>
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Course / Branch</th>
              <th>Sem / Year</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr>
                <td colSpan={4} style={{ color: "var(--muted)" }}>Nothing pending review.</td>
              </tr>
            )}
            {items.map((p) => (
              <tr key={p.id}>
                <td>
                  <a href={p.fileUrl} target="_blank" rel="noreferrer">{p.title}</a>
                </td>
                <td>{p.course} / {p.branch}</td>
                <td>S{p.semester} / {p.year}</td>
                <td>
                  <div className="row">
                    <button
                      className="primary"
                      onClick={() => decide(p.id, "approved")}
                      disabled={busyId === p.id}
                    >
                      Approve
                    </button>
                    <button
                      className="danger"
                      onClick={() => decide(p.id, "rejected")}
                      disabled={busyId === p.id}
                    >
                      Reject
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
