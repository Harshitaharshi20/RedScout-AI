import React from "react";
import Link from "next/link";
import { Sparkles, Brain, FileText, ArrowRight, ShieldCheck, Zap } from "lucide-react";
import { APP_METADATA } from "@/lib/constants";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-bg-base text-foreground aurora-bg">
      {/* Top Header navbar */}
      <header className="h-16 w-full border-b border-border-subtle bg-bg-base/40 backdrop-blur-md px-6 flex items-center justify-between z-10 sticky top-0">
        <div className="flex items-center gap-2 font-bold text-text-primary">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white shadow-glow">
            <Sparkles className="w-4 h-4 text-accent-cyan" />
          </div>
          <span className="text-lg tracking-tight bg-gradient-to-r from-brand-100 to-brand-400 bg-clip-text text-transparent font-extrabold">
            RedScout AI
          </span>
        </div>

        <nav className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-semibold text-text-secondary hover:text-text-primary transition-colors">
            Login
          </Link>
          <Link href="/register" className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-brand-500 hover:bg-brand-400 text-white shadow-glow transition-all">
            <span>Register</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </nav>
      </header>

      {/* Hero section */}
      <main className="flex-grow flex flex-col items-center justify-center text-center px-6 py-20 z-10 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-semibold mb-8 select-none animate-pulse">
          <Sparkles className="w-3.5 h-3.5 text-accent-cyan" />
          <span>Intelligent Candidate Matching Platform</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight text-text-primary">
          Hire Smarter with{" "}
          <span className="bg-gradient-to-r from-brand-300 via-accent-cyan to-brand-400 bg-clip-text text-transparent">
            Explainable AI.
          </span>
        </h1>

        <p className="text-base md:text-lg text-text-secondary max-w-2xl mt-6 leading-relaxed">
          RedScout AI parses raw resume packages, structures matching algorithms deterministically, 
          identifies hidden talent, and explains recommendations in human-friendly interview notes.
        </p>

        <div className="flex items-center gap-4 mt-10">
          <Link
            href="/login"
            className="flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-lg bg-brand-500 hover:bg-brand-400 text-white shadow-glow transition-all"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="#features"
            className="px-6 py-3 text-sm font-semibold rounded-lg bg-bg-surface hover:bg-bg-elevated border border-border-default text-text-primary transition-colors"
          >
            Learn More
          </a>
        </div>

        {/* Feature Highlights Grid */}
        <section id="features" className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-24 text-left">
          <div className="p-6 rounded-xl border border-border-subtle bg-bg-surface/40 backdrop-blur-sm hover:border-border-default transition-all duration-200">
            <div className="w-10 h-10 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mb-4 text-brand-400">
              <Brain className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-text-primary">Multi-factor Scoring</h3>
            <p className="text-xs text-text-tertiary mt-2 leading-relaxed">
              Heuristics-weighted ranking integrating experience, hard skills, education, and soft profiles.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-border-subtle bg-bg-surface/40 backdrop-blur-sm hover:border-border-default transition-all duration-200">
            <div className="w-10 h-10 rounded-lg bg-accent-cyan-dim/20 border border-accent-cyan/20 flex items-center justify-center mb-4 text-accent-cyan">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-text-primary">Hidden Talent</h3>
            <p className="text-xs text-text-tertiary mt-2 leading-relaxed">
              Discovers transition capability, growth potential, adjacent skills, and learning velocities.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-border-subtle bg-bg-surface/40 backdrop-blur-sm hover:border-border-default transition-all duration-200">
            <div className="w-10 h-10 rounded-lg bg-success/10 border border-success/20 flex items-center justify-center mb-4 text-success">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-text-primary">Explainable AI</h3>
            <p className="text-xs text-text-tertiary mt-2 leading-relaxed">
              Provides detailed recruiter-friendly notes with strengths, weaknesses, and interview questions.
            </p>
          </div>
        </section>
      </main>

      {/* Footer footer info */}
      <footer className="h-16 w-full border-t border-border-subtle bg-bg-base/40 backdrop-blur-md px-6 flex items-center justify-between text-xs text-text-tertiary z-10">
        <span>© 2026 {APP_METADATA.name} Engine. All rights reserved.</span>
        <span>Version {APP_METADATA.version}</span>
      </footer>
    </div>
  );
}
