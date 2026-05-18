"use client";

import { useEffect, useState } from "react";
import { api } from "../../../lib/api";

interface University { id: string; name: string; shortCode: string }

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export default function UploadPyq() {
  const [universities, setUniversities] = useState<University[]>([]);
  const [form, setForm] = useState({
    title: "",
    universityId: "",
    course: "B.Tech",
    branch: "CSE",
    subject: "",
    semester: "1",
    year: String(new Date().getFullYear()),
    tags: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    api.get<University[]>("/api/universities").then(setUniversities).catch(() => undefined);
  }, []);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setMsg("Please choose a file.");
      return;
    }
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    fd.append("file", file);

    const token = window.localStorage.getItem("unipyq.token");
    const res = await fetch(`${API_URL}/api/pyqs`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: fd,
    });
    setMsg(res.ok ? "Uploaded! Awaiting super admin approval." : `Failed: ${res.status}`);
  }

  return (
    <>
      <h2 className="section-title">Upload PYQ</h2>
      <form onSubmit={onSubmit} className="card" style={{ display: "grid", gap: 12, maxWidth: 560 }}>
        <input placeholder="Title" value={form.title} onChange={(e) => update("title", e.target.value)} />
        <select value={form.universityId} onChange={(e) => update("universityId", e.target.value)}>
          <option value="">Select university</option>
          {universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <div className="row" style={{ gap: 12 }}>
          <input placeholder="Course (B.Tech)" value={form.course} onChange={(e) => update("course", e.target.value)} />
          <input placeholder="Branch (CSE)" value={form.branch} onChange={(e) => update("branch", e.target.value)} />
        </div>
        <input placeholder="Subject" value={form.subject} onChange={(e) => update("subject", e.target.value)} />
        <div className="row" style={{ gap: 12 }}>
          <input placeholder="Semester" value={form.semester} onChange={(e) => update("semester", e.target.value)} />
          <input placeholder="Year" value={form.year} onChange={(e) => update("year", e.target.value)} />
        </div>
        <input placeholder="Tags (comma separated)" value={form.tags} onChange={(e) => update("tags", e.target.value)} />
        <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <button type="submit" className="primary">Upload</button>
        {msg && <p style={{ color: "var(--muted)" }}>{msg}</p>}
      </form>
    </>
  );
}
