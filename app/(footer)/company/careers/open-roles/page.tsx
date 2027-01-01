'use client';

import React, { useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { withSearchSelections } from '@/lib/url';
import { Check, ChevronsUpDown } from 'lucide-react';
import {
  AnimatedArrowUpRight,
  AnimatedChevronDown,
  AnimatedSearchClose,
} from '@/components/ui/animated';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useInputScrollMask } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface RoleItem {
  id: string;
  title: string;
  team: string;
  location: string;
  url?: string;
}

const TEAMS = [
  'All teams',
  'Research',
  'Engineering',
  'Operations',
  'Product',
  'Security',
];

const LOCATIONS = [
  'All locations',
  'Canada, CA',
  'India, IN',
  'London, UK',
  'New York, NY',
  'San Francisco, CA',
];

// No static mock data currently
const ROLES_DATA: RoleItem[] = [];

function RoleFilter({ name, options, value, align }: {
  name: 'team' | 'location';
  options: string[];
  value: string;
  align: 'start' | 'end';
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  return (
    <DropdownMenu modal={false} open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        asChild
        ref={triggerRef}
        // Wait for the completed click or tap, as the Blogs popovers do.
        onPointerDown={event => {
          if (event.button === 0 && !event.ctrlKey) event.preventDefault();
        }}
        onClick={event => {
          if (!event.ctrlKey) setOpen(previous => !previous);
        }}
      >
        <button
          type="button"
          className="group flex h-10 w-full min-w-0 items-center justify-between gap-1 rounded-full border border-border/80 bg-background px-3 text-sm text-foreground transition-colors hover:bg-secondary data-[state=open]:bg-secondary dark:border-white/10 sm:gap-2.5 sm:px-4 sm:text-base outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span className="truncate">{value}</span>
          <ChevronsUpDown size={20} className="shrink-0 text-muted-foreground group-hover:text-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        aria-label={`Filter by ${name}`}
        onInteractOutside={event => {
          // The trigger's click handles its own toggle after pointerdown.
          if (event.target instanceof Node && triggerRef.current?.contains(event.target)) {
            event.preventDefault();
          }
        }}
        align={align}
        sideOffset={8}
        collisionPadding={12}
        className="z-30 w-[calc(var(--radix-dropdown-menu-trigger-width)*2+0.75rem)] max-w-[var(--radix-dropdown-menu-content-available-width)] max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto rounded-[25px] sm:rounded-3xl !border !border-border/80 !bg-background p-1.5 backdrop-blur-none dark:!border-white/10"
      >
        {options.map(option => (
          <DropdownMenuItem
            key={option}
            aria-current={option === value || undefined}
            onSelect={() => router.push(withSearchSelections({ [name]: option === options[0] ? [] : [option] }), { scroll: false })}
            className="group justify-between gap-2 rounded-xl px-3 py-2 text-sm hover:bg-secondary active:bg-secondary"
          >
            <span>{option}</span>
            {option === value && <Check aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground shrink-0" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function OpenRolesPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const {
    scrollMaskClass: searchScrollMaskClass,
    updateScrollMask: updateSearchScrollMask,
  } = useInputScrollMask(searchInputRef, [searchQuery]);
  const selectedTeam = TEAMS.find(team => team === searchParams.team) ?? TEAMS[0];
  const selectedLocation = LOCATIONS.find(location => location === searchParams.location) ?? LOCATIONS[0];
  const hasSearchOrFilter =
    searchQuery.trim().length > 0 || selectedTeam !== TEAMS[0] || selectedLocation !== LOCATIONS[0];

  const filteredRoles = useMemo(() => {
    return ROLES_DATA.filter((role) => {
      if (selectedTeam !== 'All teams' && role.team !== selectedTeam) {
        return false;
      }
      if (selectedLocation !== 'All locations' && !role.location.includes(selectedLocation)) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = role.title.toLowerCase().includes(q);
        const matchTeam = role.team.toLowerCase().includes(q);
        const matchLoc = role.location.toLowerCase().includes(q);
        if (!matchTitle && !matchTeam && !matchLoc) return false;
      }
      return true;
    });
  }, [searchQuery, selectedTeam, selectedLocation]);

  return (
    <div className="py-12 sm:py-20 w-full min-w-0 select-none">
      <header className="mb-12 sm:mb-16 text-center">
        <p className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-3">
          Careers
        </p>
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-foreground mb-4">
          Open roles at CloseAI
        </h1>
        <p className="text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Explore opportunities to build safe, beneficial artificial general intelligence.
        </p>
      </header>

      {/* SEARCH AND PROPER DROPDOWNS BAR */}
      <section>
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
          {/* Help Page Type Search Input */}
          <div className="relative flex-1 w-full group">
            <button
              type="button"
              disabled={!searchQuery}
              onClick={() => setSearchQuery("")}
              className={cn(
                'absolute left-4 top-1/2 -translate-y-1/2 flex items-center justify-center transition-colors z-10 outline-none rounded-full p-0.5',
                searchQuery
                  ? 'text-foreground cursor-pointer hover:opacity-90'
                  : 'text-muted-foreground group-focus-within:text-foreground pointer-events-none'
              )}
              aria-label={searchQuery ? 'Clear search' : 'Search'}
            >
              <AnimatedSearchClose
                isOpen={Boolean(searchQuery.trim())}
                size={20}
              />
            </button>
            <label className="flex items-center w-full pl-12 pr-4 h-10 bg-background border border-border/80 dark:border-white/10 rounded-full transition-colors cursor-text">
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onScroll={updateSearchScrollMask}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSearchQuery('');
                  }
                }}
                placeholder="Search roles"
                className={cn(
                  'h-full w-full min-w-0 bg-transparent border-0 p-0 text-base text-foreground placeholder:text-foreground outline-none focus:outline-none',
                  searchScrollMaskClass
                )}
              />
            </label>
          </div>

          <div className="grid w-full grid-cols-2 gap-3 sm:w-[calc(20rem+0.75rem)] sm:shrink-0">
            <RoleFilter name="team" options={TEAMS} value={selectedTeam} align="start" />
            <RoleFilter name="location" options={LOCATIONS} value={selectedLocation} align="end" />
          </div>
        </div>
      </section>

      <section
        aria-label="Open positions"
        className={filteredRoles.length === 0 ? 'py-12 text-center sm:py-16' : 'pt-10 pb-16'}
      >
        <p role="status" className="text-sm text-muted-foreground">
          {hasSearchOrFilter && filteredRoles.length === 0
            ? 'No roles found'
            : `${filteredRoles.length} open ${filteredRoles.length === 1 ? 'role' : 'roles'}`}
        </p>
        {filteredRoles.length > 0 && (
          <div className="mt-4 space-y-3">
            {filteredRoles.map((role) => (
              <a
                key={role.id}
                href={role.url || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between p-4 sm:p-5 bg-background border border-border/80 dark:border-white/10 rounded-xl hover:bg-secondary transition-all cursor-pointer"
              >
                <div>
                  <h3 className="text-base sm:text-lg font-medium text-foreground mb-1 group-hover:text-foreground">
                    {role.title}
                  </h3>
                  <div className="text-sm text-muted-foreground">
                    {role.team} • {role.location}
                  </div>
                </div>
                <AnimatedArrowUpRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
              </a>
            ))}
          </div>
        )}
      </section>

      {/* BACK TO OVERVIEW & CULTURE */}
      <section className="pt-8 border-t border-border/80 text-center">
        <p className="text-sm text-muted-foreground">
          Want to know more about our mission, culture, and benefits?{' '}
          <Link
            href="/company/careers"
            className="rounded-full text-foreground hover:opacity-90 cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
          >
            <span>Learn more</span>
          </Link>
        </p>
      </section>
    </div>
  );
}
