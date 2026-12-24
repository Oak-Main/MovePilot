import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Boxes,
  CalendarClock,
  Check,
  Home,
  MapPin,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Truck,
  Users,
  Zap,
} from 'lucide-react';
import { Button, Card, Eyebrow, Input, Skeleton } from '@/components/ui';
import { cn } from '@/lib/cn';
import { api, ApiError, type TimelineTask } from '@/lib/api';
import { readPlan, todayIso, writePlan, type MovePlan } from '@/lib/plan';
import { AeoCredibilityRecap, ToolHeader } from '@/components/AeoBlocks';

/* ==========================================================================
   /timeline: a week-by-week plan built from a move date. No account is needed.
   POST /api/timeline/generate returns the dated tasks and stores nothing; the plan and
   the ticked tasks are kept in this browser (src/lib/plan.ts).
   ========================================================================== */

// Category -> monoline icon (categories come verbatim from the backend template).
const CATEGORY_ICON: Record<string, ReactNode> = {
  carrier: <ShieldCheck />,
  inventory: <Boxes />,
  declutter: <Trash2 />,
  address: <MapPin />,
  utilities: <Zap />,
  family: <Users />,
  packing: <PackageCheck />,
  moveweek: <Truck />,
};

function categoryIcon(category: string): ReactNode {
  return CATEGORY_ICON[category] ?? <Home />;
}

function errMsg(e: unknown): string {
  return e instanceof ApiError ? e.message : 'Something went wrong — please try again.';
}

/** "8 WEEKS OUT" / "MOVE WEEK" / "AFTER MOVE" from the signed week offset. */
function weekLabel(offset: number): string {
  if (offset === 0) return 'Move week';
  if (offset < 0) return 'After move';
  return `${offset} ${offset === 1 ? 'week' : 'weeks'} out`;
}

const DATE_FMT = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});
function formatDue(iso: string): string {
  const ms = Date.parse(`${iso}T00:00:00Z`);
  return Number.isNaN(ms) ? iso : DATE_FMT.format(new Date(ms));
}

// ---------------------------------------------------------------------------
// Loading skeleton spine
// ---------------------------------------------------------------------------

function SpineSkeleton() {
  return (
    <ol
      aria-busy="true"
      className="relative ml-2 space-y-6 border-l-2 border-dashed border-[color:var(--border-strong)] pl-8"
    >
      <span className="sr-only">Generating your timeline…</span>
      {Array.from({ length: 6 }).map((_, i) => (
        <li key={i} className="relative">
          <span
            aria-hidden="true"
            className="absolute -left-[2.6rem] top-1 h-4 w-4 rounded-full border-2 border-[color:var(--border-strong)] bg-[color:var(--bg)]"
          />
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-2 h-16 w-full rounded-lg" />
        </li>
      ))}
    </ol>
  );
}

// ---------------------------------------------------------------------------
// A single week node on the spine
// ---------------------------------------------------------------------------

function TaskNode({
  task,
  done,
  isCurrent,
  onToggle,
}: {
  task: TimelineTask;
  done: boolean;
  isCurrent: boolean;
  onToggle: () => void;
}) {
  return (
    <li className="relative">
      {/* Spine node: done = filled teal, current = pulsing glow, future = hollow */}
      <span
        aria-hidden="true"
        className={cn(
          'absolute -left-[2.6rem] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2 transition-colors',
          done
            ? 'border-accent bg-accent'
            : isCurrent
              ? 'border-accent bg-[color:var(--bg)] shadow-glow-accent'
              : 'border-[color:var(--border-strong)] bg-[color:var(--bg)]',
        )}
      >
        {isCurrent && !done && (
          <span className="absolute inset-0 -z-10 animate-ping2 rounded-full bg-accent/40" />
        )}
      </span>

      <Card
        padding="md"
        className={cn(
          'rounded-lg transition-colors',
          done && 'border-accent/40 bg-accent/[0.04]',
        )}
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-surface-sunk text-accent-ink dark:text-accent [&_svg]:h-5 [&_svg]:w-5"
          >
            {categoryIcon(task.category)}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Eyebrow>{weekLabel(task.week_offset)}</Eyebrow>
              <span className="text-caption uppercase tracking-[0.06em] text-text-faint">
                {task.category}
              </span>
              {task.overdue && !done && (
                <span className="inline-flex items-center gap-1 rounded-pill border border-[color:var(--danger)]/35 bg-[color:var(--danger)]/12 px-2 py-0.5 text-caption font-semibold text-[color:var(--danger)]">
                  <AlertTriangle size={12} aria-hidden="true" />
                  Overdue
                </span>
              )}
            </div>
            <p
              className={cn(
                'mt-1 text-body font-medium text-text',
                done && 'text-text-muted line-through',
              )}
            >
              {task.title}
            </p>
            <p className="mt-1 tabular text-body-sm text-text-faint">
              Due <time dateTime={task.due_date}>{formatDue(task.due_date)}</time>
            </p>
          </div>

          {/* Checkbox — fills teal + advances the spine (local progress display) */}
          <button
            type="button"
            role="checkbox"
            aria-checked={done}
            aria-label={`Mark "${task.title}" ${done ? 'not done' : 'done'}`}
            onClick={onToggle}
            className={cn(
              'mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-[1.5px] transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]',
              done
                ? 'border-accent bg-accent text-[#04241f]'
                : 'border-[color:var(--border-strong)] text-transparent hover:border-accent',
            )}
          >
            <Check size={16} aria-hidden="true" />
          </button>
        </div>
      </Card>
    </li>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

type Status = 'idle' | 'loading' | 'ready' | 'error';

export function Timeline() {
  const min = todayIso();

  const [plan, setPlan] = useState<MovePlan | null>(null);
  const [moveDate, setMoveDate] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  // Bring back the plan saved in this browser.
  useEffect(() => {
    const saved = readPlan(todayIso());
    if (!saved) return;
    setPlan(saved);
    setMoveDate(saved.move_date);
    setStatus('ready');
  }, []);

  const pastDate = moveDate !== '' && moveDate < min;
  const canGenerate = moveDate !== '' && !pastDate && status !== 'loading';

  const update = (next: MovePlan | null) => {
    setPlan(next);
    writePlan(next);
  };

  const generate = () => {
    if (!canGenerate) return;
    setStatus('loading');
    setError(null);
    api.timeline
      .generate({ move_date: moveDate })
      .then((res) => {
        // A new date moves the due dates; tasks already ticked stay ticked.
        const ticked = new Set(plan?.tasks.filter((t) => t.done).map((t) => t.title));
        update({
          move_date: res.move_date,
          tasks: res.tasks.map((t) => ({ ...t, done: ticked.has(t.title) })),
        });
        setStatus('ready');
      })
      .catch((e) => {
        setError(errMsg(e));
        setStatus('error');
      });
  };

  const reset = () => {
    update(null);
    setMoveDate('');
    setStatus('idle');
  };

  const toggle = (index: number) => {
    if (!plan) return;
    update({
      ...plan,
      tasks: plan.tasks.map((t, i) => (i === index ? { ...t, done: !t.done } : t)),
    });
  };

  const tasks = plan?.tasks ?? [];
  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.done).length;
  // The first task not yet done is the "current" node on the spine.
  const currentIndex = tasks.findIndex((t) => !t.done);

  return (
    <article id="moving-timeline" className="container-mp py-6 md:py-16">
      <ToolHeader
        eyebrow="Move timeline"
        title="A week-by-week plan from your move date."
        note="Now works without an account."
        bluf="Pick your move date and MovePilot lists what to do and by when, from checking your mover’s federal record eight weeks out to changing your address. The plan and your ticks stay in this browser."
      />

        <section
          id="timeline-builder"
          data-aeo-interactive="true"
          className="mt-5 grid grid-cols-1 gap-6 md:mt-10 lg:grid-cols-[22rem_1fr] lg:gap-8"
        >
          {/* ---------------- Date picker (left) ---------------- */}
          <div className="lg:sticky lg:top-20 lg:self-start">
            <Card padding="none" className="rounded-xl p-5 md:p-8">
              <div className="flex items-center gap-2">
                <Sparkles size={18} aria-hidden="true" className="text-accent-ink dark:text-accent" />
                <h2 className="font-sans text-h5 font-semibold text-text">Set your move date</h2>
              </div>
              <div className="mt-5">
                <Input
                  label="Move date"
                  type="date"
                  min={min}
                  value={moveDate}
                  onChange={(e) => setMoveDate(e.target.value)}
                  error={pastDate ? 'Your move date can’t be in the past.' : undefined}
                  hint={pastDate ? undefined : 'We build your countdown backward from this date.'}
                />
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button onClick={generate} loading={status === 'loading'} disabled={!canGenerate}>
                  <CalendarClock size={18} aria-hidden="true" />
                  {plan ? 'Update dates' : 'Make my plan'}
                </Button>
                {plan && (
                  <Button variant="secondary" onClick={reset}>
                    <RotateCcw size={16} aria-hidden="true" />
                    Clear plan
                  </Button>
                )}
              </div>

              {total > 0 && (
                <div className="mt-6 border-t border-[color:var(--border)] pt-5" role="status">
                  <div className="flex items-baseline justify-between">
                    <span className="text-caption font-semibold uppercase tracking-[0.08em] text-text-faint">
                      Progress
                    </span>
                    <span className="tabular text-body-sm font-semibold text-text">
                      {doneCount} / {total} done
                    </span>
                  </div>
                  <div
                    className="mt-2 h-2 w-full overflow-hidden rounded-pill bg-surface-sunk"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-pill bg-accent transition-[width] duration-base"
                      style={{ width: `${total ? (doneCount / total) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* ---------------- Spine (right) ---------------- */}
          <div>
            {status === 'loading' ? (
              <SpineSkeleton />
            ) : status === 'error' ? (
              <div className="flex flex-col items-start gap-3 rounded-lg border border-[color:var(--danger)]/35 bg-[color:var(--danger)]/10 p-5">
                <p className="flex items-center gap-2 text-body-sm font-medium text-[color:var(--danger)]">
                  <AlertTriangle size={18} aria-hidden="true" />
                  {error}
                </p>
                <Button size="sm" variant="secondary" onClick={generate}>
                  Try again
                </Button>
              </div>
            ) : total > 0 ? (
              <ol className="relative ml-2 space-y-6 border-l-2 border-dashed border-[color:var(--border-strong)] pl-8">
                {tasks.map((t, i) => (
                  <TaskNode
                    key={t.title}
                    task={t}
                    done={t.done}
                    isCurrent={i === currentIndex}
                    onToggle={() => toggle(i)}
                  />
                ))}
              </ol>
            ) : (
              // Empty / idle state
              <Card padding="lg" className="rounded-xl">
                <div className="flex flex-col items-center gap-4 py-8 text-center">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-sunk text-text-faint [&_svg]:h-7 [&_svg]:w-7"
                  >
                    <CalendarClock />
                  </span>
                  <p className="max-w-prose text-body text-text-muted">
                    Your dated task list appears here, with anything already overdue marked.
                  </p>
                  <Link
                    to="/tools/volume"
                    className="text-body-sm font-semibold text-accent-text dark:text-accent"
                  >
                    Or add up your furniture first
                  </Link>
                </div>
              </Card>
            )}
          </div>
        </section>

      <div className="mt-10 max-w-4xl">
        <AeoCredibilityRecap />
      </div>
    </article>
  );
}
