'use client';

import React from 'react';
import Link from 'next/link';
import { AnimatedArrow, AnimatedArrowUpRight } from '@/components/ui/animated';
import { Sparkles, Brain, Cpu, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

export default function ResearchOverviewPage() {
  const { user } = useAuth();
  const researchPapers = [
    {
      title: "Frontier Reasoning with Hierarchical Self-Consistency Chains",
      authors: "CloseAI Research Team",
      date: "August 2026",
      tag: "Reasoning",
      abstract: "We introduce a novel architecture for multi-turn deductive reasoning that evaluates candidate proof steps through parallel search trees.",
    },
    {
      title: "Multimodal Video Perception and Spatiotemporal Action Grounding",
      authors: "Vision Intelligence Lab",
      date: "July 2026",
      tag: "Multimodal",
      abstract: "Exploring continuous high-frame-rate frame representations for complex spatial manipulation and dynamic camera reasoning.",
    },
    {
      title: "Self-Verifiable Code Synthesis Across Polyglot Codebases",
      authors: "Codex",
      date: "June 2026",
      tag: "Code & Math",
      abstract: "Achieving state-of-the-art benchmarks on SWE-bench through automated linting, test synthesis, and iterative sandbox execution.",
    },
    {
      title: "Provable Alignment & Red Teaming for Autonomous Agents",
      authors: "Safety & Alignment Group",
      date: "May 2026",
      tag: "Safety",
      abstract: "Formulating formal safety bounds and guardrail boundaries for tool-augmented agents operating in high-stakes environments.",
    },
  ];

  return (
    <div className="py-20 max-w-5xl mx-auto select-none">
      {/* Header */}
      <div className="max-w-3xl mb-16">
        <p className="text-base font-semibold text-muted-foreground tracking-wider uppercase mb-3">
          CloseAI Research
        </p>
        <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight text-foreground mb-6 leading-[1.1]">
          Pioneering safe, beneficial artificial intelligence.
        </h1>
        <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed">
          Our research focuses on frontier reasoning architectures, multimodal understanding, and verifiable alignment systems that empower human potential.
        </p>
      </div>

      {/* Hero Research Spotlight */}
      <div className="bg-background rounded-sm border border-border/80 dark:border-white/10 p-8 sm:p-12 mb-16">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-base font-semibold uppercase tracking-wider text-foreground">
            Featured Breakthrough
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-semibold text-foreground mb-4">
          GPT-6.2 Astra and Sol: The Next Paradigm in Multistep Deductive Inference
        </h2>
        <p className="text-muted-foreground text-base sm:text-base max-w-2xl mb-8 leading-relaxed">
          Delivering 3x faster chain-of-thought verification with 94.2% accuracy on competitive Olympiad mathematics and complex algorithmic engineering benchmarks.
        </p>
        <Link
          href={user ? "/c" : "/gc"}
          target="_blank"
          rel="noopener noreferrer"
          className="h-10 px-4 rounded-full bg-black hover:bg-neutral-800 text-white border border-transparent dark:bg-white dark:text-black dark:border-none hover:opacity-90 active:opacity-60 text-base font-medium transition-colors cursor-pointer inline-flex items-center  gap-0.5 justify-center text-center leading-none"
        >
          <span>Try it for free</span>
          <AnimatedArrowUpRight size={20} />
        </Link>
      </div>

      {/* Publications Index */}
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-border/80">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Selected Publications
          </h2>
          <span className="text-base text-muted-foreground">Updated August 2026</span>
        </div>

        <div className="space-y-6">
          {researchPapers.map((paper, i) => (
            <div
              key={i}
              className="p-6 rounded-2xl border border-border/80 dark:border-none bg-card transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[15px] font-semibold tracking-wider uppercase bg-secondary px-2.5 py-1 rounded-full text-foreground">
                  {paper.tag}
                </span>
                <span className="text-base text-muted-foreground">{paper.date}</span>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">
                {paper.title}
              </h3>
              <p className="text-base text-muted-foreground mb-4 leading-relaxed">
                {paper.abstract}
              </p>
              <p className="text-base text-muted-foreground">{paper.authors}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
