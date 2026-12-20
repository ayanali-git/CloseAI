'use client';

import React from 'react';
import Link from 'next/link';
import { AnimatedArrow } from '@/components/ui/animated';
import { Building2, ShieldCheck, Zap, Users, BarChart3, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function EnterprisePage() {
  const enterpriseFeatures = [
    {
      icon: ShieldCheck,
      title: "Enterprise Data Privacy",
      description: "Dedicated isolated tenant architecture. Customer inputs and outputs are never retained or used to train models.",
    },
    {
      icon: Zap,
      title: "Unlimited High-Speed Inference",
      description: "Dedicated GPU clusters guarantee sub-second latency and custom rate limit allocations for critical workflows.",
    },
    {
      icon: Lock,
      title: "SSO & SCIM Provisioning",
      description: "SAML 2.0, Okta, Azure AD, and automated role-based access control with granular audit logging.",
    },
    {
      icon: Users,
      title: "Team Workspaces & Shared Canvas",
      description: "Collaborative prompt libraries, shared document indexing, and role-governed generative projects.",
    },
  ];

  return (
    <div className="py-20 w-full min-w-0 select-none">
      {/* Header */}
      <div className="max-w-3xl mb-16">
        <p className="text-base font-semibold text-muted-foreground tracking-wider uppercase mb-3">
          CloseAI for Business
        </p>
        <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight text-foreground mb-6 leading-[1.1]">
          Supercharge your organization with frontier AI.
        </h1>
        <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed mb-8">
          Empower your teams with industry-leading intelligence, enterprise security, and administrative governance designed for global scale.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/company/contact"
            className="flex h-10 px-4 items-center justify-center rounded-full border border-border/80 dark:[[data-marketing-guest=true]_&]:border-white/10 bg-card px-4 text-[15px] font-normal text-card-foreground transition-colors hover:bg-secondary dark:hover:bg-[#202020] dark:[[data-marketing-guest=true]_&]:hover:bg-[#404040] cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
          >
            Contact Us
          </Link>
          <Button asChild className="group rounded-full h-10 px-4 font-medium bg-foreground text-background hover:opacity-90 active:opacity-60 cursor-pointer">
            <Link href="/product/plans" className="inline-flex items-center justify-center">
              <span>View plans</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
        {enterpriseFeatures.map((feat, i) => {
          const Icon = feat.icon;
          return (
            <div
              key={i}
              className="p-8 rounded-sm border border-border/80 dark:border-none bg-card transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-2xl bg-secondary flex items-center justify-center mb-6">
                  <Icon className="w-6 h-6 text-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">{feat.title}</h3>
                <p className="text-base text-muted-foreground leading-relaxed">{feat.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Customer Trust Banner */}
      <div className="rounded-sm bg-card border border-border/80 dark:border-none p-10 sm:p-20 text-center">
        <h2 className="text-4xl sm:text-5xl font-semibold text-foreground mb-4">
          Trusted by millions of users
        </h2>
        <p className="text-muted-foreground text-base max-w-lg mx-auto mb-8">
          Join thousands of enterprises transforming productivity with closeAI&apos;s secure reasoning infrastructure.
        </p>
        <Button asChild className="group rounded-full h-10 px-4 gap-0.5 text-base font-medium bg-foreground text-background hover:opacity-90 active:opacity-60 cursor-pointer">
          <Link href="/company/contact" className="flex items-center">
            <span>Schedule now</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}
