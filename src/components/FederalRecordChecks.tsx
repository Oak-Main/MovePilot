import { CheckCircle2 } from 'lucide-react';
import { FEDERAL_RECORD_CHECKS } from '@/lib/federal-record';

/** The points to read on a mover's official FMCSA record. */
export function FederalRecordChecks() {
  return (
    <ul className="flex flex-col gap-4">
      {FEDERAL_RECORD_CHECKS.map((check) => (
        <li key={check.title} className="flex items-start gap-3">
          <CheckCircle2
            size={18}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-accent-ink dark:text-accent"
          />
          <div>
            <p className="text-body font-semibold text-text">{check.title}</p>
            <p className="mt-0.5 text-body-sm text-text-muted">{check.body}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
