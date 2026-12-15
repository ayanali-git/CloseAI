'use client';

import Image from 'next/image';
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { withSearchSelections } from '@/lib/url';
import { useAuth } from '@/hooks/use-auth';
import { AnimatedChevronDown } from '@/components/ui/animated';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';
import { posts, displayDate, coverUrl, topics, years, toCategorySlug, categoryFromSlug } from './posts';
import { ChevronsUpDown } from 'lucide-react';

const categories = ['All', ...topics];
const filterGroups = { Topic: topics, Year: years };
type Filters = Record<keyof typeof filterGroups, string[]>;
const defaultFilterLabels: Record<keyof Filters, string> = {
  Topic: 'All topics',
  Year: 'All years',
};
const sortOptions = [
  { value: 'all', label: 'All sorts' },
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
] as const;
type SortOption = (typeof sortOptions)[number]['value'];
type Post = (typeof posts)[number];

const pageSize = 9;

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function FilterScrollArea({ children }: { children: ReactNode }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;

    const updateScrollable = () => {
      viewport.toggleAttribute('data-scrollable', viewport.scrollHeight > viewport.clientHeight + 1);
    };

    updateScrollable();
    const observer = new ResizeObserver(updateScrollable);
    observer.observe(viewport);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={viewportRef}
      className="max-h-52 overflow-x-hidden overflow-y-auto max-sm:data-[scrollable]:pr-1.5"
    >
      <div ref={contentRef}>{children}</div>
    </div>
  );
}

function parseParamList(value: string | string[] | undefined) {
  return [value]
    .flat()
    .flatMap(item => (item ? item.split(',') : []))
    .map(item => item.trim())
    .filter(Boolean);
}

function sameSelection(a: string[], b: string[]) {
  const setA = new Set(a);
  const setB = new Set(b);
  return setA.size === setB.size && Array.from(setA).every(item => setB.has(item));
}

function BlogCover({ title, wide = false }: { title: string; wide?: boolean }) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>('loading');

  return (
    <div className={cn('relative overflow-hidden rounded-sm bg-secondary', wide ? 'aspect-video sm:aspect-[20/9]' : 'aspect-square')}>
      {status === 'loading' && <Skeleton aria-hidden="true" className="absolute inset-0" />}
      <Image
        unoptimized
        src={coverUrl(title)}
        alt=""
        width={wide ? 1440 : 512}
        height={wide ? 648 : 512}
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('failed')}
        className={cn(
          'h-full w-full object-cover motion-safe:transition-[opacity,transform] motion-safe:duration-300',
          status === 'loaded' ? 'opacity-100' : 'opacity-0',
          !wide && 'motion-safe:group-hover:scale-[1.025]'
        )}
      />
    </div>
  );
}

function BlogPostView({ post }: { post: Post }) {
  const { user } = useAuth();
  const isGuest = !user;

  return (
    <div className="w-full min-w-0 py-12 text-foreground sm:py-20">
      <article>
        <div className="mx-auto max-w-3xl">
          <div className="flex gap-3 text-sm">
            <span>{post.category}</span>
            <time className="text-muted-foreground" dateTime={post.date}>
              {displayDate(post.date)}
            </time>
          </div>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">{post.title}</h1>
          <p className="mt-6 text-xl leading-relaxed">{post.intro}</p>
        </div>
        <div className="my-8 w-full sm:my-12">
          <BlogCover key={post.slug} title={post.title} wide />
        </div>
        <div className="mx-auto max-w-3xl">
          <p className="text-lg leading-relaxed">{post.body}</p>
        </div>
      </article>
      <section
        aria-label="Post details"
        className="mt-20 rounded-sm bg-card border border-border/80 dark:border-none p-10 sm:p-20 flex flex-col items-center"
      >
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-wrap gap-2">
            {topics.map(topic => (
              <Link
                key={topic}
                href={`/company/blogs/${toCategorySlug(topic)}`}
                className={cn(
                  'inline-flex items-center rounded-full px-3.5 py-1.5 text-md font-normal text-muted-foreground transition-colors hover:bg-secondary outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                  isGuest
                    ? 'dark:bg-[#303030] dark:hover:bg-[#404040] dark:active:bg-[#404040] dark:focus-visible:ring-offset-[#303030]'
                    : 'dark:bg-[#101010] dark:hover:bg-[#202020] dark:active:bg-[#202020] dark:focus-visible:ring-offset-[#101010]'
                )}
              >
                {topic}
              </Link>
            ))}
          </div>
          <div className="mt-8 px-3.5 sm:mt-10">
            <p className="text-md text-muted-foreground">Author</p>
            <p className="mt-2 text-md font-normal text-foreground">CloseAI Team</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function BlogsIndexView({
  category,
  searchParams,
}: {
  category?: string;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const isGuest = !user;
  const rawTopics = parseParamList(searchParams.topic);
  const rawYears = parseParamList(searchParams.year);
  const filters: Filters = {
    Topic: topics.filter(topic => rawTopics.includes(toCategorySlug(topic)) || rawTopics.includes(topic)),
    Year: years.filter(year => rawYears.includes(year)),
  };
  const [draft, setDraft] = useState<Filters>(filters);
  const [filterOpen, setFilterOpen] = useState(false);
  const hasFilterChanges = (Object.keys(filterGroups) as (keyof Filters)[]).some(
    group => !sameSelection(draft[group], filters[group])
  );
  const sort: SortOption =
    searchParams.sort === 'newest'
      ? 'newest'
      : searchParams.sort === 'oldest'
        ? 'oldest'
        : 'all';
  const [sortOpen, setSortOpen] = useState(false);
  const openedByPointer = useRef(false);
  const categoryRow = useRef<HTMLDivElement>(null);
  const controlsRow = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const [controlsWidth, setControlsWidth] = useState<number>();

  useEffect(() => {
    const row = categoryRow.current;
    if (!row) return;
    function updateEdges() {
      if (!row) return;
      setEdges({
        left: row.scrollLeft > 6,
        right: row.scrollLeft + row.clientWidth < row.scrollWidth - 7,
      });
    }
    updateEdges();
    const observer = new ResizeObserver(updateEdges);
    observer.observe(row);
    if (row.firstElementChild) observer.observe(row.firstElementChild);
    row.addEventListener('scroll', updateEdges, { passive: true });
    return () => {
      observer.disconnect();
      row.removeEventListener('scroll', updateEdges);
    };
  }, []);

  useEffect(() => {
    const row = controlsRow.current;
    if (!row) return;
    const updateWidth = () => setControlsWidth(row.getBoundingClientRect().width);
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const row = categoryRow.current;
    if (!row) return;
    const active = row.querySelector<HTMLElement>('[aria-current="page"]');
    if (!active) return;
    const left = active.offsetLeft - 6;
    const right = active.offsetLeft + active.offsetWidth + 6;
    if (left < row.scrollLeft) {
      row.scrollLeft = left;
    } else if (right > row.scrollLeft + row.clientWidth) {
      row.scrollLeft = right - row.clientWidth;
    }
  }, [category, filters.Topic.length]);

  const [limit, setLimit] = useState(pageSize);
  useEffect(() => { setLimit(pageSize); }, [category, searchParams.topic, searchParams.year, sort]);

  function applyFilters(next: Filters) {
    const topicSlugs = next.Topic.map(toCategorySlug);
    const targetPath = topicSlugs.length ? '/company/blogs' : undefined;
    router.push(withSearchSelections({ topic: topicSlugs, year: next.Year }, targetPath), { scroll: false });
  }

  function categoryHref(item: string) {
    const queryParams = new URLSearchParams();
    if (filters.Year.length) queryParams.set('year', filters.Year.join(','));
    if (sort === 'oldest' || sort === 'newest') {
      queryParams.set('sort', sort);
    }
    const query = queryParams.toString();
    const base = item === 'All' ? '/company/blogs' : `/company/blogs/${toCategorySlug(item)}`;
    return query ? `${base}?${query}` : base;
  }

  function handlePopoverAutoFocus(event: Event) {
    if (!openedByPointer.current) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement | null)?.focus({ preventScroll: true });
  }

  const popoverWidthStyle = controlsWidth ? { width: controlsWidth } : undefined;
  const filterTriggerLabel = 'All filters';
  const sortTriggerLabel = 'All sorts';

  const matching = posts
    .filter(
      post =>
        (!category || post.category === category) &&
        (!filters.Topic.length || filters.Topic.includes(post.category)) &&
        (!filters.Year.length || filters.Year.includes(post.date.slice(0, 4)))
    )
    .sort((a, b) => {
      if (sort === 'newest') return b.date.localeCompare(a.date);
      if (sort === 'oldest') return a.date.localeCompare(b.date);
      return 0;
    });

  return (
    <div className="w-full min-w-0 py-12 text-foreground sm:py-20">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Blogs</h1>
      <div className="mt-6 grid grid-cols-1 items-center gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="relative min-w-0">
          <div ref={categoryRow} className="no-scrollbar -mx-1.5 -my-1.5 overflow-x-auto px-1.5 py-1.5">
            <nav aria-label="Blog categories" className="flex w-max items-center gap-1.5">
              {categories.map(item => {
                const isActive = category ? item === category : item === 'All' && !filters.Topic.length;
                return (
                  <Link
                    key={item}
                    href={categoryHref(item)}
                    scroll={false}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-4 text-sm font-normal transition-colors sm:text-base outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                      isActive
                        ? 'bg-foreground text-background'
                        : 'text-muted-foreground hover:bg-secondary'
                    )}
                  >
                    {item}
                  </Link>
                );
              })}
            </nav>
          </div>
          {edges.left && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-y-1.5 -left-1.5 w-[34px]"
              style={{ background: 'linear-gradient(to right, hsl(var(--background)) 6px, transparent)' }}
            />
          )}
          {edges.right && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-y-1.5 -right-1.5 w-[34px]"
              style={{ background: 'linear-gradient(to left, hsl(var(--background)) 6px, transparent)' }}
            />
          )}
        </div>
        <div ref={controlsRow} className="grid grid-cols-2 gap-3 sm:col-start-2 lg:col-start-3">
          <Popover
            open={filterOpen}
            onOpenChange={open => {
              if (open) setDraft(filters);
              setFilterOpen(open);
            }}
          >
            <PopoverTrigger asChild>
              <button
                className={cn(
                  'group flex h-10 w-full min-w-0 cursor-pointer select-none items-center justify-between gap-1 rounded-full border border-border/80 dark:border-none bg-card px-3 text-[15px] font-normal text-card-foreground transition-colors hover:bg-secondary data-[state=open]:bg-secondary outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:gap-2.5 sm:px-4',
                  isGuest
                    ? 'dark:hover:bg-[#404040] dark:data-[state=open]:bg-[#404040]'
                    : 'dark:hover:bg-[#202020] dark:data-[state=open]:bg-[#202020]'
                )}
                type="button"
                onPointerDown={() => {
                  openedByPointer.current = true;
                }}
                onKeyDown={() => {
                  openedByPointer.current = false;
                }}
              >
                <span className="truncate">{filterTriggerLabel}</span>
                <ChevronsUpDown
                  size={20}
                  className="shrink-0 text-muted-foreground group-hover:text-foreground"
                />
              </button>
            </PopoverTrigger>
            <PopoverContent
              aria-label="Filter blogs"
              align="start"
              sideOffset={8}
              collisionPadding={12}
              onOpenAutoFocus={handlePopoverAutoFocus}
              style={popoverWidthStyle}
              className={cn(
                'z-30 w-[min(26rem,calc(100vw-3rem))] select-none rounded-[25px] sm:rounded-3xl !border bg-white p-3 backdrop-blur-none',
                isGuest ? 'dark:bg-[#303030] !border-border/80 dark:!border-white/10' : 'dark:bg-[#101010] !border-border/80'
              )}
            >
              <form
                onSubmit={event => {
                  event.preventDefault();
                  if (!hasFilterChanges) return;
                  applyFilters(draft);
                  setFilterOpen(false);
                }}
              >
                <div className="grid grid-cols-2">
                  {(Object.keys(filterGroups) as (keyof Filters)[]).map((group, index) => (
                    <div
                      key={group}
                      className={
                        index === 0
                          ? 'min-w-0 pr-3'
                          : 'min-w-0 border-l border-border/80 dark:border-white/10 pl-3'
                      }
                    >
                      <fieldset className="min-w-0">
                        <legend className="px-2 pb-1 text-sm text-muted-foreground">{group}</legend>
                        <FilterScrollArea>
                          <label
                            className={cn(
                              'flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-secondary active:bg-secondary [&:has(:focus-visible)]:bg-secondary',
                              isGuest
                                ? 'dark:hover:bg-[#404040] dark:active:bg-[#404040] dark:[&:has(:focus-visible)]:bg-[#404040]'
                                : 'dark:hover:bg-[#202020] dark:active:bg-[#202020] dark:[&:has(:focus-visible)]:bg-[#202020]'
                            )}
                          >
                            <Checkbox
                              className="shrink-0 rounded-[5px] border-muted-foreground bg-background text-foreground transition-[border-color,background-color] duration-150 data-[state=checked]:border-foreground data-[state=checked]:bg-foreground data-[state=checked]:text-background motion-reduce:transition-none"
                              aria-label={defaultFilterLabels[group]}
                              checked={draft[group].length === 0}
                              onCheckedChange={() => {
                                setDraft(previous => ({
                                  ...previous,
                                  [group]: [],
                                }));
                              }}
                            />
                            {defaultFilterLabels[group]}
                          </label>
                          {filterGroups[group].map(option => (
                            <label
                              key={option}
                              className={cn(
                                'flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-secondary active:bg-secondary [&:has(:focus-visible)]:bg-secondary',
                                isGuest
                                  ? 'dark:hover:bg-[#404040] dark:active:bg-[#404040] dark:[&:has(:focus-visible)]:bg-[#404040]'
                                  : 'dark:hover:bg-[#202020] dark:active:bg-[#202020] dark:[&:has(:focus-visible)]:bg-[#202020]'
                              )}
                            >
                              <Checkbox
                                className="shrink-0 rounded-[5px] border-muted-foreground bg-background text-foreground transition-[border-color,background-color] duration-150 data-[state=checked]:border-foreground data-[state=checked]:bg-foreground data-[state=checked]:text-background motion-reduce:transition-none"
                                aria-label={option}
                                checked={draft[group].includes(option)}
                                onCheckedChange={checked => {
                                  setDraft(previous => ({
                                    ...previous,
                                    [group]:
                                      checked === true
                                        ? (previous[group].includes(option) ? previous[group] : [...previous[group], option])
                                        : previous[group].filter(value => value !== option),
                                  }));
                                }}
                              />
                              {option}
                            </label>
                          ))}
                        </FilterScrollArea>
                      </fieldset>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex justify-end gap-2 border-t border-border/80 dark:border-white/10 pt-3">
                  <Button
                    type="button"
                    variant="ghost"
                    className={cn(
                      'rounded-full text-sm font-normal hover:bg-secondary active:bg-secondary border',
                      isGuest ? 'dark:hover:bg-[#404040] border-border/80 dark:border-white/10' : 'dark:hover:bg-[#202020] border-border/80'
                    )}
                    onClick={() => setFilterOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={!hasFilterChanges}
                    className="rounded-full bg-foreground hover:opacity-90 active:opacity-60 transition-colors text-sm font-medium text-background disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:opacity-60"
                  >
                    Apply
                  </Button>
                </div>
              </form>
            </PopoverContent>
          </Popover>
          <Popover open={sortOpen} onOpenChange={setSortOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                className={cn(
                  'group flex h-10 w-full min-w-0 cursor-pointer select-none items-center justify-between gap-1 rounded-full border border-border/80 dark:border-none bg-card px-3 text-[15px] font-normal text-card-foreground transition-colors hover:bg-secondary data-[state=open]:bg-secondary outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:gap-2.5 sm:px-4',
                  isGuest
                    ? 'dark:hover:bg-[#404040] dark:data-[state=open]:bg-[#404040]'
                    : 'dark:hover:bg-[#202020] dark:data-[state=open]:bg-[#202020]'
                )}
                onPointerDown={() => {
                  openedByPointer.current = true;
                }}
                onKeyDown={() => {
                  openedByPointer.current = false;
                }}
              >
                <span className="truncate">{sortTriggerLabel}</span>
                <ChevronsUpDown
                  size={20}
                  className="shrink-0 text-muted-foreground group-hover:text-foreground"
                />
              </button>
            </PopoverTrigger>
            <PopoverContent
              aria-label="Sort blogs"
              align="end"
              sideOffset={8}
              collisionPadding={12}
              onOpenAutoFocus={handlePopoverAutoFocus}
              style={popoverWidthStyle}
              className={cn(
                'z-30 w-[min(26rem,calc(100vw-3rem))] select-none rounded-[25px] sm:rounded-3xl !border bg-white p-3 backdrop-blur-none',
                isGuest ? 'dark:bg-[#303030] !border-border/80 dark:!border-white/10' : 'dark:bg-[#101010] !border-border/80'
              )}
            >
              <fieldset className="min-w-0">
                <legend className="px-2 pb-1 text-sm text-muted-foreground">Sort</legend>
                <RadioGroup
                  aria-label="Sort order"
                  className="gap-0"
                  value={sort}
                  onValueChange={value =>
                    router.push(withSearchSelections({ sort: value === 'all' ? [] : [value] }), { scroll: false })
                  }
                >
                  {sortOptions.map(option => (
                    <label
                      key={option.value}
                      className={cn(
                        'flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-secondary active:bg-secondary [&:has(:focus-visible)]:bg-secondary',
                        isGuest
                          ? 'dark:hover:bg-[#404040] dark:active:bg-[#404040] dark:[&:has(:focus-visible)]:bg-[#404040]'
                          : 'dark:hover:bg-[#202020] dark:active:bg-[#202020] dark:[&:has(:focus-visible)]:bg-[#202020]'
                      )}
                    >
                      <RadioGroupItem
                        aria-label={option.label}
                        value={option.value}
                        className="shrink-0 border-muted-foreground bg-background text-foreground transition-[border-color] duration-150 data-[state=checked]:border-foreground data-[state=checked]:bg-background data-[state=checked]:text-foreground motion-reduce:transition-none"
                      />
                      {option.label}
                    </label>
                  ))}
                </RadioGroup>
              </fieldset>
            </PopoverContent>
          </Popover>
        </div>
      </div>
      <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-y-16">
        {matching.slice(0, limit).map(post => (
          <article key={post.slug}>
            <Link href={`/company/blogs/${post.slug}`} className="group block rounded-sm">
              <BlogCover key={sort} title={post.title} />
              <h2 className="mt-4 text-xl font-semibold leading-snug tracking-tight">{post.title}</h2>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 text-sm">
                <span className="font-medium">{post.category}</span>
                <time className="text-muted-foreground" dateTime={post.date}>
                  {displayDate(post.date)}
                </time>
              </div>
            </Link>
          </article>
        ))}
      </div>
      {!matching.length && <p className="mt-10 text-muted-foreground">No blogs match these filters.</p>}
      {limit < matching.length && (
        <div className="mt-12 text-center">
          <Button
            className="rounded-full bg-foreground text-background"
            onClick={() => setLimit(count => count + (count === pageSize ? pageSize : 3))}
          >
            Load more
          </Button>
        </div>
      )}
    </div>
  );
}

export default function BlogsPage({
  params,
  searchParams,
}: {
  params?: { slug?: string };
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const slug = params?.slug;
  const post = slug ? posts.find(item => item.slug === slug) : undefined;
  if (post) return <BlogPostView post={post} />;

  const category = slug ? categoryFromSlug(slug) : undefined;
  return <BlogsIndexView category={category} searchParams={searchParams} />;
}
