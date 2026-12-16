"use client";

import { Button, LoadingButtonLabel } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import { Code2, FileSearch, FileUp, FlaskConical, Globe, Headphones, Image as ImageIcon, Images, MessageCircle, MessagesSquare, SlidersHorizontal, Users, Zap } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/use-auth";
import { useSubscription } from "@/components/subscription-provider";
import { normalizePlanId } from "@/lib/plans";
import toast from "@/lib/toast";

const PLANS = [
  {
    id: "free",
    name: "Free",
    monthlyPrice: 0,
    yearlyPrice: 0,
    headline: "Try CloseAI",
    description: "Intelligence for everyday tasks",
    features: [
      [MessageCircle, "10 conversations a day"],
      [Globe, "Search the web and revisit past chats"],
      [FileUp, "Upload files for basic analysis"],
      [ImageIcon, "Create up to 5 images a day"],
    ],
  },
  {
    id: "plus",
    name: "Plus",
    monthlyPrice: 99,
    yearlyPrice: 999,
    headline: "Advanced capabilities",
    description: "Advanced reasoning for deeper work",
    features: [
      [MessagesSquare, "Unlimited conversations with priority responses"],
      [FileSearch, "Analyze complex documents and code"],
      [Images, "Create up to 100 images a day"],
      [SlidersHorizontal, "Set custom instructions for your chats"],
      [FlaskConical, "Get early access to reasoning models"],
    ],
  },
  {
    id: "pro",
    name: "Pro",
    monthlyPrice: 199,
    yearlyPrice: 1999,
    headline: "Frontier intelligence",
    description: "Maximum access for demanding projects",
    features: [
      [Zap, "Get the fastest responses"],
      [Images, "Create unlimited images"],
      [Users, "Collaborate in shared workspaces"],
      [Code2, "Build with the developer API"],
      [Headphones, "Reach dedicated support around the clock"],
    ],
  },
] as const;

export function PlansPanel() {
  const { user, token, loading: authLoading } = useAuth();
  const {
    plan: currentPlan,
    interval: currentInterval,
    hasActiveSubscription,
    loading: subLoading,
    refreshSubscription,
  } = useSubscription();
  const [yearlySelection, setYearlySelection] = useState<boolean | null>(null);
  const isYearly = yearlySelection ?? (!hasActiveSubscription || currentInterval === "yearly");
  const [loading, setLoading] = useState<string | null>(null);
  const handledStripeReturnRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined" || authLoading || handledStripeReturnRef.current) return;
    const url = new URL(window.location.href);
    const isSuccess = url.searchParams.get("success") === "true";
    const sessionId = url.searchParams.get("session_id");
    const isCanceled = url.searchParams.get("canceled") === "true";

    if (!isSuccess && !isCanceled) return;
    handledStripeReturnRef.current = true;

    const cleanReturnUrl = () => {
      url.searchParams.delete("success");
      url.searchParams.delete("session_id");
      url.searchParams.delete("canceled");
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    };

    if (isCanceled) {
      cleanReturnUrl();
      toast.info("Checkout canceled");
      return;
    }

    if (isSuccess && sessionId && user) {
      (async () => {
        try {
          const headers: Record<string, string> = {};
          if (token) headers.Authorization = `Bearer ${token}`;
          const res = await fetch(
            `/api/stripe/verify-session?session_id=${encodeURIComponent(sessionId)}`,
            { headers }
          );
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || "Failed to verify subscription");
          }
          await refreshSubscription();
          toast.success("Plan updated");
        } catch (err: any) {
          toast.error(err.message || "Failed to verify subscription");
        } finally {
          cleanReturnUrl();
        }
      })();
    } else {
      cleanReturnUrl();
    }
  }, [authLoading, user, token, refreshSubscription]);

  const getReturnPath = () =>
    typeof window !== "undefined"
      ? `${window.location.pathname}${window.location.search}`
      : "/c";

  const handleUpgrade = async (planId: string) => {
    if (!user) {
      toast.error("Please log in to upgrade your plan");
      return;
    }
    setLoading(planId);
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers.Authorization = `Bearer ${token}`;
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers,
        body: JSON.stringify({
          plan: planId,
          interval: isYearly ? "yearly" : "monthly",
          returnPath: getReturnPath(),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to create checkout session");
      window.location.href = data.url;
    } catch (error: any) {
      toast.error(error.message || "Failed to start checkout");
      setLoading(null);
    }
  };

  const handleManage = async () => {
    if (!user) return;
    setLoading("manage");
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers.Authorization = `Bearer ${token}`;
      const response = await fetch("/api/stripe/portal", {
        method: "POST",
        headers,
        body: JSON.stringify({ returnPath: getReturnPath() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to open subscription portal");
      window.location.href = data.url;
    } catch (error: any) {
      toast.error(error.message || "Failed to open subscription portal");
      setLoading(null);
    }
  };

  if (subLoading) {
    return (
      <div aria-label="Loading plans" aria-busy="true" className="space-y-5 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="h-4 w-14 animate-pulse rounded-xl bg-secondary dark:bg-neutral-800/80" />
            <div className="h-6 w-11 animate-pulse rounded-full bg-secondary dark:bg-neutral-800/80" />
            <div className="h-4 w-11 animate-pulse rounded-xl bg-secondary dark:bg-neutral-800/60" />
          </div>
          <div className="h-10 w-28 animate-pulse rounded-full bg-secondary dark:bg-neutral-800/80" />
        </div>

        <div className="flex flex-col gap-4">
          {PLANS.map((plan) => {
            const isPlus = plan.name === "Plus";
            return (
              <div
                key={plan.id}
                className={`flex min-w-0 flex-col gap-4 rounded-3xl border p-5 ${
                  isPlus
                    ? "plan-plus-card"
                    : "border-border/80 bg-transparent dark:border-white/10"
                }`}
              >
                <div className="h-5 w-12 animate-pulse rounded-xl bg-secondary dark:bg-neutral-800/80" />
                <div>
                  <div className="h-6 w-48 animate-pulse rounded-xl bg-secondary dark:bg-neutral-800/80" />
                  <div className="mt-2 h-4 w-56 animate-pulse rounded-xl bg-secondary dark:bg-neutral-800/60" />
                </div>
                <div className="h-10 w-full animate-pulse rounded-full bg-secondary dark:bg-neutral-800/80" />
                <div className="h-7 w-28 animate-pulse rounded-xl bg-secondary dark:bg-neutral-800/80" />
                <div className="space-y-3 py-1">
                  {plan.features.map(([, feature]) => (
                    <div key={feature} className="flex items-center gap-3">
                      <div className="h-4 w-4 shrink-0 animate-pulse rounded-full bg-secondary dark:bg-neutral-800/80" />
                      <div className="h-4 w-3/4 animate-pulse rounded-xl bg-secondary dark:bg-neutral-800/60" />
                    </div>
                  ))}
                </div>
                <div className="pt-2">
                  <div className="h-3.5 w-48 animate-pulse rounded-xl bg-secondary dark:bg-neutral-800/50" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm">
          <span className={isYearly ? "text-muted-foreground" : "text-foreground"}>Monthly</span>
          <Switch aria-label="Yearly billing" checked={isYearly} onCheckedChange={setYearlySelection} />
          <span className={isYearly ? "text-foreground" : "text-muted-foreground"}>Yearly</span>
        </div>
        {hasActiveSubscription && (
          <Button
            type="button"
            onClick={handleManage}
            disabled={loading !== null}
            aria-busy={loading === "manage"}
            className="rounded-full bg-foreground text-sm text-background disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:opacity-60"
          >
            <LoadingButtonLabel loading={loading === "manage"}>Manage plan</LoadingButtonLabel>
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-4">
        {PLANS.map((plan) => {
          const isPlus = plan.name === "Plus";
          const normalizedCurrentPlan = normalizePlanId(currentPlan);
          const isCurrent = normalizedCurrentPlan === plan.id &&
            (plan.id === "free" || currentInterval === (isYearly ? "yearly" : "monthly"));
          const included = normalizedCurrentPlan === "pro" && isPlus;
          const canUpgrade = plan.id !== "free" && !isCurrent && !included;
          const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;

          let action = `Upgrade to ${plan.name}`;
          if (isCurrent) action = "Your current plan";
          else if (included) action = "Included in Pro";
          else if (plan.id === "free") action = "Free plan";

          return (
            <article
              key={plan.id}
              aria-label={plan.name}
              className={`flex min-w-0 flex-col gap-4 rounded-3xl border p-5 ${
                isPlus
                  ? "plan-plus-card"
                  : "border-border/80 bg-transparent dark:border-white/10"
              }`}
            >
              <h4 className="text-base font-semibold">{plan.name}</h4>
              <div>
                <p className="text-[1.375rem] font-semibold leading-tight tracking-tight">{plan.headline}</p>
                <p className="mt-2 text-sm leading-5 text-muted-foreground">{plan.description}</p>
              </div>
              <Button
                type="button"
                variant={canUpgrade ? "default" : "outline"}
                disabled={!canUpgrade || loading !== null}
                aria-busy={loading === plan.id}
                onClick={() => handleUpgrade(plan.id)}
                className={`h-10 w-full rounded-full text-base disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:opacity-60 ${
                  !canUpgrade
                    ? "border-border/80 dark:border-white/10 bg-transparent text-muted-foreground hover:bg-transparent hover:text-muted-foreground"
                    : isPlus
                    ? "plan-plus-btn"
                    : "bg-foreground text-background"
                }`}
              >
                <LoadingButtonLabel loading={loading === plan.id}>{action}</LoadingButtonLabel>
              </Button>
              <p className="flex flex-wrap items-baseline gap-x-1.5">
                {plan.id === "pro" || plan.id === "plus" ? <span className="text-sm font-medium text-muted-foreground">From</span> : null}
                <span className="text-2xl font-medium tracking-tight">₹{price.toLocaleString("en-IN")}</span>
                <span className="text-sm font-medium text-muted-foreground">/{isYearly ? "year" : "month"}</span>
              </p>
              <ul aria-label={`${plan.name} features`} className="space-y-3 py-1">
                {plan.features.map(([Icon, feature]) => (
                  <li key={feature} className="flex items-start gap-3 text-sm leading-5">
                    <Icon aria-hidden="true" size={20} strokeWidth={1.65} className={`mt-0.5 shrink-0 ${isPlus ? "plan-plus-icon" : "text-muted-foreground"}`} />
                    {feature}
                  </li>
                ))}
              </ul>
              <footer className="pt-2 text-xs leading-relaxed text-muted-foreground [&_a]:text-foreground [&_a:hover]:opacity-90">
                {plan.id === "free" ? (
                  <>Have an existing plan? See <a href="/support/help-center">billing help</a>.</>
                ) : isPlus ? (
                  <>Includes everything in Free. <a href="/product/plans#comparison-plans">Compare plans</a>.</>
                ) : (
                  <>Includes everything in Plus. <a href="/support/terms">Acceptable policy</a>.</>
                )}
              </footer>
            </article>
          );
        })}
      </div>
    </div>
  );
}
