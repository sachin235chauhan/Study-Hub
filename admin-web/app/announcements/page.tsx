"use client";

import { useEffect, useState } from "react";
import { api } from "../../lib/api";

interface University { id: string; name: string }
interface Announcement {
  id: string;
  universityId: string;
  title: string;
  body: string;
  pinned: boolean;
  createdAt: string;
}

export default function AnnouncementsPage() {
  const [universities, setUniversities] = useState<University[]>([]);
  const [items, setItems] = useState<Announcement[]>([]);
  const [form, setForm] = useState({ universityId: "", title: "", body: "", pinned: false });

  async function load() {
    try {
      setItems(await api.get<Announcement[]>("/api/announcements"));
    } catch {
      setItems([]);
    }
  }

  useEffect(() => {
    api.get<University[]>("/api/universities").then(setUniversities).catch(() => undefined);
    void load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.universityId || !form.title || !form.body) return;
    await api.post<Announcement>("/api/announcements", form);
    setForm({ universityId: "", title: "", body: "", pinned: false });
    void load();
  }

  async function remove(id: string) {
    await api.del(`/api/announcements/${id}`);
    void load();
  }

  return (
    <>
      <h2 className="section-title">Announcements</h2>

      <form onSubmit={submit} className="card" style={{ display: "grid", gap: 12, maxWidth: 560, marginBottom: 16 }}>
        <select value={form.universityId} onChange={(e) => setForm({ ...form, universityId: e.target.value })}>
          <option value="">Select university</option>
          {universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <input
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          placeholder="Body"
          value={form.body}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
          rows={4}
          style={{ background: "var(--card)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 8, padding: 10 }}
        />
        <label className="row" style={{ gap: 8 }}>
          <input
            type="checkbox"
            checked={form.pinned}
            onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
            style={{ width: "auto" }}
          />
          <span>Pin to top</span>
        </label>
        <button type="submit" className="primary">Post announcement</button>
      </form>

      <div className="card">
        <table>
          <thead><tr><th>Title</th><th>Pinned</th><th>Created</th><th></th></tr></thead>
          <tbody>
            {items.length === 0 && (
              <tr><td colSpan={4} style={{ color: "var(--muted)" }}>No announcements yet.</td></tr>
            )}
            {items.map((a) => (
              <tr key={a.id}>
                <td><strong>{a.title}</strong><br /><span style={{ color: "var(--muted)" }}>{a.body}</span></td>
                <td>{a.pinned ? "Yes" : "No"}</td>
                <td>{new Date(a.createdAt).toLocaleDateString()}</td>
                <td><button className="danger" onClick={() => remove(a.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
