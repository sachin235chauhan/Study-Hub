"use client";

import { useEffect, useState } from "react";
import { api } from "../../lib/api";

interface University {
  id: string;
  name: string;
  shortCode: string;
  country?: string;
}

export default function Universities() {
  const [items, setItems] = useState<University[]>([]);
  const [name, setName] = useState("");
  const [shortCode, setShortCode] = useState("");

  async function load() {
    try {
      setItems(await api.get<University[]>("/api/universities"));
    } catch {
      setItems([]);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !shortCode) return;
    await api.post<University>("/api/universities", { name, shortCode });
    setName("");
    setShortCode("");
    void load();
  }

  async function remove(id: string) {
    await api.del(`/api/universities/${id}`);
    void load();
  }

  return (
    <>
      <h2 className="section-title">Universities</h2>

      <form onSubmit={add} className="card" style={{ display: "grid", gap: 12, maxWidth: 480, marginBottom: 16 }}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="University name" />
        <input value={shortCode} onChange={(e) => setShortCode(e.target.value)} placeholder="Short code (e.g. AKTU)" />
        <button type="submit" className="primary">Add university</button>
      </form>

      <div className="card">
        <table>
          <thead>
            <tr><th>Name</th><th>Code</th><th>Country</th><th></th></tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr><td colSpan={4} style={{ color: "var(--muted)" }}>No universities yet.</td></tr>
            )}
            {items.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.shortCode}</td>
                <td>{u.country ?? "-"}</td>
                <td><button className="danger" onClick={() => remove(u.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
