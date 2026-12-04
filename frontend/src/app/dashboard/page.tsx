"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ShieldCheck, Trophy, LogOut, TerminalSquare } from "lucide-react";
import { apiRequest, getCsrfToken } from "@/lib/api";

type User = { id: string; fullName: string; email: string; role: string };
export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [csrf, setCsrf] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    getCsrfToken().then(setCsrf).catch(() => {});
    apiRequest<User>("/auth/me").then(setUser).catch(() => window.location.replace("/login"));
  }, []);
  async function logout() {
    try { await apiRequest("/auth/logout", {}, csrf); } finally { window.location.assign("/login"); }
  }
  return <main className="dashboard-shell">
    <header className="topbar"><Link href="/" className="brand"><span className="brand-mark"><ShieldCheck/></span><span>CYBER <b>DIARIES</b></span></Link><button className="btn btn-ghost" onClick={logout}><LogOut size={17}/> Logout</button></header>
    <section className="dashboard-hero"><div className="eyebrow"><span className="pulse-dot"/> SECURE LEARNING ENVIRONMENT</div><h1>Welcome{user ? `, ${user.fullName}` : " back"}.</h1><p>Your cybersecurity learning journey starts here.</p><div className="role-chip">Account role: {user?.role || "Loading..."}</div></section>
    <section className="dashboard-cards">
      <article className="feature-card"><BookOpen/><h3>Learning Path</h3><p>Structured topics and guided lessons will appear here.</p><span className="coming-soon">Foundation ready</span></article>
      <article className="feature-card"><Trophy/><h3>Challenges</h3><p>Practice tasks and server-verified scoring.</p><span className="coming-soon">Foundation ready</span></article>
      <article className="feature-card"><TerminalSquare/><h3>Isolated Labs</h3><p>Temporary lab environments managed by the separate Lab Service.</p><span className="coming-soon">Not enabled yet</span></article>
    </section>
    {error && <p className="form-error">{error}</p>}
  </main>;
}
