'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  Brain, Check, Code2, FileSearch, FileUp, Gauge, Gem, Headphones, Image, Images,
  MessageCircle, MessagesSquare, Search, SlidersHorizontal, Sparkles, UserRound, UsersRound, X,
} from 'lucide-react';
import { AnimatedArrow, AnimatedArrowUpRight } from '@/components/ui/animated';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { settingsHashFor } from '@/lib/settings-hash';

const plans = [
  {
    name: 'Free',
    headline: 'Try CloseAI',
    description: 'Intelligence for everyday tasks',
    price: '₹0',
    footer: (
      <>
        <p>Have an existing plan? See <Link href="/support/help-center">billing help</Link>.</p>
        <p>Daily chat and image limits apply.</p>
        <a href="#comparison-plans" aria-label="Learn more about Free plan limits">Learn more</a>
      </>
    ),
    features: [
      [MessageCircle, '10 conversations a day'],
      [Search, 'Search the web and revisit past chats'],
      [FileUp, 'Upload files for basic analysis'],
      [Image, 'Create up to 5 images a day'],
    ],
  },
  {
    name: 'Plus',
    headline: 'Advanced capabilities',
    description: 'Advanced reasoning for deeper work',
    price: '₹999',
    footer: <a href="#comparison-plans" aria-label="Compare the Plus plan">Compare plans</a>,
    features: [
      [MessagesSquare, 'Unlimited conversations with priority responses'],
      [FileSearch, 'Analyze complex documents and code'],
      [Images, 'Create up to 100 images a day'],
      [SlidersHorizontal, 'Set custom instructions for your chats'],
      [Brain, 'Get early access to reasoning models'],
    ],
  },
  {
    name: 'Pro',
    headline: 'Frontier intelligence',
    description: 'Maximum access for demanding projects',
    price: '₹1,999',
    footer: (
      <>
        <p>Unlimited use is subject to our acceptable policy.</p>
        <Link href="/support/terms" aria-label="Learn more about acceptable use">Learn more</Link>
      </>
    ),
    features: [
      [Gauge, 'Get the fastest responses'],
      [Images, 'Create unlimited images'],
      [UsersRound, 'Collaborate in shared workspaces'],
      [Code2, 'Build with the developer API'],
      [Headphones, 'Reach dedicated support around the clock'],
    ],
  },
] as const;

type PlanName = (typeof plans)[number]['name'];
type FeatureRow = {
  feature: string;
  access: Record<PlanName, string | boolean>;
  note?: number;
};

const comparison: { title: string; rows: FeatureRow[] }[] = [
  {
    title: 'Essentials',
    rows: [
      { feature: 'Daily conversations', note: 1, access: { Free: '10', Plus: 'Unlimited', Pro: 'Unlimited' } },
      { feature: 'Chat history', access: { Free: true, Plus: true, Pro: true } },
      { feature: 'Web search', access: { Free: true, Plus: true, Pro: true } },
    ],
  },
  {
    title: 'Models',
    rows: [
      { feature: 'Response speed', access: { Free: 'Standard', Plus: 'Priority', Pro: 'Fastest' } },
      { feature: 'Document and code analysis', note: 2, access: { Free: 'Basic', Plus: 'Advanced', Pro: 'Advanced' } },
      { feature: 'Early access to reasoning models', access: { Free: false, Plus: true, Pro: true } },
    ],
  },
  {
    title: 'Features',
    rows: [
      { feature: 'Daily image generations', access: { Free: '5', Plus: '100', Pro: 'Unlimited' } },
      { feature: 'File uploads', access: { Free: true, Plus: true, Pro: true } },
      { feature: 'Custom instructions', note: 3, access: { Free: false, Plus: true, Pro: true } },
      { feature: 'Shared workspaces', note: 4, access: { Free: false, Plus: false, Pro: true } },
      { feature: 'Developer API access', access: { Free: false, Plus: false, Pro: true } },
      { feature: 'Dedicated support', access: { Free: false, Plus: false, Pro: '24/7' } },
    ],
  },
];

function PlanButton({ name, compact, onClick }: {
  name: PlanName;
  compact?: boolean;
  onClick: () => void;
}) {
  const ArrowIcon = name === 'Plus' ? AnimatedArrowUpRight : AnimatedArrow;
  return (
    <Button
      type="button"
      onClick={onClick}
      className={`group rounded-full font-medium ${
        name === 'Plus' ? 'plan-plus-btn' : 'bg-foreground text-background'
      } ${
        compact
          ? 'h-8 w-full px-1.5 text-[11px] sm:h-10 sm:w-auto sm:gap-1 sm:px-4 sm:text-sm'
          : 'h-10 w-full text-base'
      }`}
    >
      Get {name}
      <ArrowIcon
        size={20}
        aria-hidden="true"
        className={compact ? 'ml-0 max-sm:max-h-3 max-sm:max-w-3 sm:ml-1.5' : undefined}
      />
    </Button>
  );
}

function AccessValue({ value, isPlus }: { value: string | boolean; isPlus?: boolean }) {
  if (typeof value === 'string') return <>{value}</>;
  return (
    <>
      {value ? (
        <Check aria-hidden="true" className={`mx-auto h-4 w-4 ${isPlus ? 'plan-plus-icon' : ''}`} />
      ) : (
        <X aria-hidden="true" className="mx-auto h-4 w-4 text-muted-foreground" />
      )}
      <span className="sr-only">{value ? 'Included' : 'Not included'}</span>
    </>
  );
}

export default function PlansPage() {
  const { user } = useAuth();
  const tableWrapperRef = useRef<HTMLDivElement>(null);
  const plusThRef = useRef<HTMLTableCellElement>(null);
  const [plusColRect, setPlusColRect] = useState<{ left: number; width: number } | null>(null);

  useEffect(() => {
    const wrapper = tableWrapperRef.current;
    const plusTh = plusThRef.current;
    if (!wrapper || !plusTh) return;
    const update = () => {
      const wrapperRect = wrapper.getBoundingClientRect();
      const thRect = plusTh.getBoundingClientRect();
      setPlusColRect({
        left: thRect.left - wrapperRect.left,
        width: thRect.width,
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(wrapper);
    observer.observe(plusTh);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  function handlePlanClick(name: PlanName) {
    const target = user ? `/c${settingsHashFor('plans')}` : '/gc?auth=login';
    if (name === 'Plus') {
      window.open(target, '_blank', 'noopener,noreferrer');
      return;
    }
    window.location.assign(target);
  }

  return (
    <div className="mx-auto w-full min-w-0 py-12 text-foreground sm:py-20">
      <header className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Plans
        </p>
        <h1 className="mb-6 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl md:text-7xl">
          Plans in CloseAI
        </h1>
        <p className="text-lg leading-relaxed text-muted-foreground sm:text-xl">
          Compare plans for everyday questions, creative work, and bigger projects.
        </p>
      </header>

      <section aria-label="Individual plans">
        <nav aria-label="Plan audience" className="mx-auto flex w-fit max-w-full justify-center py-2">
          <div className="inline-flex items-stretch rounded-full border border-border/80 bg-background gap-1 p-1 text-sm font-medium">
            <Button asChild className="h-10 gap-2 rounded-full bg-foreground px-3 text-sm text-background sm:min-w-[11rem] sm:px-6">
              <a href="#individual-plans" aria-current="page">
                <UserRound size={20} aria-hidden="true" />
                Individual
              </a>
            </Button>
            <Button asChild variant="ghost" className="group h-10 gap-2 rounded-full px-3 text-sm hover:bg-secondary sm:min-w-[11rem] sm:px-6">
              <Link href="/business/enterprise">
                <UsersRound size={20} aria-hidden="true" className="text-muted-foreground group-hover:text-foreground" />
                Enterprise
              </Link>
            </Button>
          </div>
        </nav>

        <div id="individual-plans" className="mt-6 grid scroll-mt-20 gap-4 md:grid-cols-3 lg:gap-6">
          {plans.map((plan, index) => (
            <article key={plan.name} className={`flex min-w-0 flex-col rounded-3xl border p-5 lg:p-6 ${
              plan.name === 'Plus'
                ? 'plan-plus-card'
                : 'border-border bg-transparent dark:border-white/10'
            }`}>
              <h2 className="text-2xl font-semibold tracking-tight">{plan.name}</h2>
              <p className="mt-1.5 text-sm leading-5 text-muted-foreground md:min-h-[2.5rem]">{plan.description}</p>
              <div className="mb-5 mt-5">
                <div className="h-5">
                  {plan.name === 'Pro' || plan.name === 'Plus' ? (
                    <span className="text-sm font-medium text-muted-foreground">From</span>
                  ) : null}
                </div>
                <p className="flex flex-wrap items-baseline gap-x-1.5">
                  <span className="text-4xl font-semibold leading-tight tracking-tight">{plan.price}</span>
                  <span className="whitespace-nowrap text-sm font-medium text-muted-foreground">/year</span>
                </p>
              </div>
              <PlanButton name={plan.name} onClick={() => handlePlanClick(plan.name)} />
              {index > 0 ? (() => {
                const PrevIcon = plan.name === 'Pro' ? Sparkles : Gem;
                return (
                  <h3 className="mt-6 flex items-center gap-2 border-b border-border/80 pb-4 text-sm font-normal dark:border-white/10">
                    <PrevIcon size={15} strokeWidth={1.75} className={`shrink-0 ${plan.name === 'Plus' ? 'plan-plus-icon' : 'text-muted-foreground'}`} aria-hidden="true" />
                    Everything in {plans[index - 1].name} and:
                  </h3>
                );
              })() : (
                <div className="mt-6 hidden items-center border-b border-transparent pb-4 text-sm font-medium invisible md:flex" aria-hidden="true">
                  &nbsp;
                </div>
              )}
              <ul aria-label={`${plan.name} features`} className={`space-y-3 ${index === 0 ? 'mt-6 md:mt-4' : 'mt-4'}`}>
                {plan.features.map(([, feature]) => (
                  <li key={feature} className="flex items-start gap-3 text-sm leading-5">
                    <Check size={20} strokeWidth={1.75} className={`mt-0.5 shrink-0 ${plan.name === 'Plus' ? 'plan-plus-icon' : 'text-muted-foreground'}`} aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              <footer className="mt-auto pt-12 text-xs leading-relaxed text-muted-foreground [&_a]:text-foreground [&_a:hover]:opacity-90">
                {plan.footer}
              </footer>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="comparison-plans" className="mt-16 border-t border-border/80 pt-12 sm:mt-24 sm:pt-16">
        <h2 id="comparison-plans" className="mb-8 scroll-mt-20 text-center text-3xl font-semibold tracking-tight sm:mb-12 sm:text-4xl">
          Compare features across plans
        </h2>
        <div ref={tableWrapperRef} className="relative w-full">
          <div
            aria-hidden="true"
            style={plusColRect ? { left: plusColRect.left, width: plusColRect.width } : undefined}
            className="plan-plus-card pointer-events-none absolute inset-y-0 left-[calc(28%+(100%-28%)/3)] w-[calc((100%-28%)/3)] rounded-3xl border sm:left-[calc(37%+(100%-37%)/3)] sm:w-[calc((100%-37%)/3)]"
          />
          <div
            aria-hidden="true"
            style={plusColRect ? { left: plusColRect.left, width: plusColRect.width } : undefined}
            className="pointer-events-none absolute bottom-0 left-[calc(28%+(100%-28%)/3)] z-30 h-6 w-[calc((100%-28%)/3)] sm:left-[calc(37%+(100%-37%)/3)] sm:w-[calc((100%-37%)/3)]"
          >
            <div className="plan-plus-bottom-mask-left absolute bottom-0 left-0 h-6 w-6" />
            <div className="plan-plus-bottom-mask-right absolute bottom-0 right-0 h-6 w-6" />
            <div className="absolute inset-x-0 bottom-0 border-b border-black/10 dark:border-white/10" />
            <div className="plan-plus-bottom-cap absolute inset-0 rounded-b-3xl border-x border-b" />
          </div>
          <table aria-labelledby="comparison-plans" className="relative w-full table-fixed border-separate border-spacing-0 text-sm">
            <colgroup>
              <col className="w-[28%] sm:w-[37%]" />
              <col span={plans.length} />
            </colgroup>
            <thead className="sticky top-14 z-20">
              <tr>
                <th scope="col" className="border-t border-t-transparent border-b border-b-black/10 dark:border-b-white/10 bg-background"><span className="sr-only">Feature</span></th>
                {plans.map((plan) =>
                  plan.name === 'Plus' ? (
                    <th ref={plusThRef} key={plan.name} scope="col" className="bg-background p-0 align-bottom">
                      <div className="plan-plus-th rounded-t-3xl border-x border-t border-b px-1 py-3 text-center sm:px-2 sm:py-4">
                        <span className="mb-2 block text-base font-semibold sm:text-lg">{plan.name}</span>
                        <PlanButton name={plan.name} compact onClick={() => handlePlanClick(plan.name)} />
                      </div>
                    </th>
                  ) : (
                    <th
                      key={plan.name}
                      scope="col"
                      className="border-t border-t-transparent border-b border-b-black/10 dark:border-b-white/10 bg-background px-1 py-3 text-center sm:px-2 sm:py-4"
                    >
                      <span className="mb-2 block text-base font-semibold sm:text-lg">{plan.name}</span>
                      <PlanButton name={plan.name} compact onClick={() => handlePlanClick(plan.name)} />
                    </th>
                  )
                )}
              </tr>
            </thead>
            {comparison.map((group, groupIndex) => {
              const isLastGroup = groupIndex === comparison.length - 1;
              return (
                <tbody key={group.title}>
                  <tr>
                    <th scope="rowgroup" colSpan={plans.length + 1} className="pb-2 pt-8 text-left text-xl font-semibold tracking-tight sm:pt-12 sm:text-2xl">
                      {group.title}
                    </th>
                  </tr>
                  {group.rows.map((row, rowIndex) => {
                    const isVeryLastRow = isLastGroup && rowIndex === group.rows.length - 1;
                    return (
                      <tr key={row.feature}>
                        <th scope="row" className="border-b border-black/10 py-4 pr-2 text-left font-medium dark:border-white/10">
                          {row.feature}
                          {row.note && (
                            <sup><a href={`#pricing-note-${row.note}`} aria-label={`Pricing note ${row.note}`}>{'*'.repeat(row.note)}</a></sup>
                          )}
                        </th>
                        {plans.map((plan) => (
                          <td
                            key={plan.name}
                            className={`px-1 py-4 text-center text-xs sm:text-sm ${
                              isVeryLastRow && plan.name === 'Plus' ? '' : 'border-b border-black/10 dark:border-white/10'
                            }`}
                          >
                            <AccessValue value={row.access[plan.name]} isPlus={plan.name === 'Plus'} />
                          </td>
                        ))}
                      </tr>
                   );
                  })}
                </tbody>
              );
            })}
          </table>
        </div>
      </section>

      <aside aria-label="Pricing notes" className="mx-auto mt-16 w-full space-y-4 text-center text-sm text-muted-foreground italic leading-relaxed sm:mt-20 [&_a:hover]:opacity-90 [&_a]:text-foreground [&_p]:scroll-mt-20">
        <p id="pricing-note-1">
          *Chat usage is subject to our <Link href="/support/terms">Acceptable policy</Link>. Images have separate daily limits, as shown above.
        </p>
        <p id="pricing-note-2">
          **Need more capacity for your organization? <Link href="/company/contact">Contact us</Link> for Business &amp; Enterprise options.
        </p>
        <p id="pricing-note-3">
          ***Your message, conversation history, uploaded content, and the model’s reply share a context window.
          The space available for a document or code sample depends on the model and how much of the conversation it already holds.
        </p>
        <p id="pricing-note-4">
          ****For API credit eligibility, grant amounts, and expiration dates, check your plan’s billing agreement or contact
          {' '}<Link href="/company/contact">Billing support</Link>. See the <Link href="/product/api-docs">API reference</Link> for help getting started.
        </p>
      </aside>
    </div>
  );
}
