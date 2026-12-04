import Link from "next/link";
import { ShieldCheck, BookOpen, Trophy, ArrowRight, LockKeyhole, TerminalSquare } from "lucide-react";
import { MascotGroup } from "@/components/MascotGroup";

export default function HomePage() {
  return (
    <main className="landing">
      <header className="topbar">
        <Link href="/" className="brand"><span className="brand-mark"><ShieldCheck size={24}/></span><span>CYBER <b>DIARIES</b></span></Link>
        <nav><a href="#about">About</a><a href="#how">How it works</a></nav>
        <div className="top-actions"><Link className="btn btn-ghost" href="/login">Login</Link><Link className="btn btn-primary" href="/register">Create account <ArrowRight size={17}/></Link></div>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse-dot"/> LEARN • PRACTICE • PROTECT</div>
          <h1>Your journey into <span>cybersecurity</span> starts here.</h1>
          <p>Build practical security skills through guided learning paths, challenges, and isolated hands-on labs.</p>
          <div className="hero-actions"><Link className="btn btn-primary btn-large" href="/register">Start learning <ArrowRight size={18}/></Link><Link className="btn btn-ghost btn-large" href="/login">I have an account</Link></div>
          <div className="trust-line"><LockKeyhole size={16}/> Safe learning environments • Progress that belongs to you</div>
        </div>
        <div className="hero-art">
          <div className="art-glow"/>
          <div className="logo-art"><span>Cyber</span><strong>Diaries</strong></div>
          <MascotGroup />
          <div className="art-caption"><ShieldCheck size={17}/> Learn cyber security safely</div>
        </div>
      </section>
      <section className="feature-grid" id="about">
        <article className="feature-card"><BookOpen/><h3>Guided learning</h3><p>Follow structured learning paths and build your knowledge step by step.</p></article>
        <article className="feature-card"><TerminalSquare/><h3>Isolated labs</h3><p>Practice in controlled environments designed to keep the host and other learners protected.</p></article>
        <article className="feature-card"><Trophy/><h3>Track progress</h3><p>Complete challenges and see your progress with server-verified results.</p></article>
      </section>
      <footer id="how"><span>© 2026 Cyber Diaries</span><span>Learn responsibly. Practice safely.</span></footer>
    </main>
  );
}
