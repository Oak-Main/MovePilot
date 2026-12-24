import type { TimelineTask } from '@/lib/api';

/**
 * The move plan lives in this browser only: the date, the dated tasks and which are ticked.
 * The server works out the dates and keeps nothing.
 */
export interface MovePlan {
  move_date: string;
  tasks: TimelineTask[];
}

const KEY = 'mp-timeline';

const isTask = (t: unknown): t is TimelineTask => {
  const x = t as Partial<TimelineTask> | null;
  return (
    !!x &&
    typeof x.title === 'string' &&
    typeof x.category === 'string' &&
    typeof x.due_date === 'string' &&
    typeof x.week_offset === 'number'
  );
};

/** The saved plan with "overdue" worked out again for today, or null. */
export function readPlan(today: string): MovePlan | null {
  try {
    const plan = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<MovePlan> | null;
    if (typeof plan?.move_date !== 'string' || !Array.isArray(plan.tasks)) return null;
    if (plan.tasks.length === 0 || !plan.tasks.every(isTask)) return null;
    return {
      move_date: plan.move_date,
      tasks: plan.tasks.map((t) => ({ ...t, done: t.done === true, overdue: t.due_date < today })),
    };
  } catch {
    return null;
  }
}

/** Save the plan, or clear it with null. A browser that blocks storage just keeps the page state. */
export function writePlan(plan: MovePlan | null): void {
  try {
    if (plan) localStorage.setItem(KEY, JSON.stringify(plan));
    else localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
}

/** Today as YYYY-MM-DD in the visitor's own time zone. */
export function todayIso(): string {
  const d = new Date();
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}
