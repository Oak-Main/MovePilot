import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/cn';

interface PollOption {
  label: string;
  source: 'chatgpt' | 'claude' | 'perplexity' | 'google_ai' | 'search' | 'reddit';
}

const POLL_OPTIONS: readonly PollOption[] = [
  { label: 'ChatGPT', source: 'chatgpt' },
  { label: 'Claude', source: 'claude' },
  { label: 'Perplexity', source: 'perplexity' },
  { label: 'Google AI', source: 'google_ai' },
  { label: 'Search', source: 'search' },
  { label: 'Reddit', source: 'reddit' },
];

/**
 * Stateless 1-tap dark-funnel attribution micro-poll.
 * Strictly zero PII, zero cookies, zero localStorage/sessionStorage, graceful silent error handling.
 */
export function AeoAttributionPoll({
  variant = 'surface',
  className,
}: {
  variant?: 'frosted' | 'surface';
  className?: string;
}) {
  const [selected, setSelected] = useState<string | null>(null);

  const handleVote = (option: PollOption) => {
    if (selected) return;
    setSelected(option.label);
    try {
      const pagePath = typeof window !== 'undefined' ? window.location.pathname : '/';
      void fetch('/_aeo/attribution', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: option.source, page_path: pagePath }),
        keepalive: true,
      }).catch(() => {
        // Silent graceful degradation when edge attribution worker is absent locally.
      });
    } catch {
      // Ignore network/runtime errors silently.
    }
  };

  const isFrosted = variant === 'frosted';

  return (
    <div
      role="region"
      aria-label="Anonymous discovery source poll"
      className={cn(
        'mt-4 rounded-md border px-3.5 py-3',
        isFrosted
          ? 'border-white/15 bg-white/[0.04] text-[#EAF1F7]'
          : 'border-[color:var(--border)] bg-surface-sunk/60 text-text',
        className,
      )}
    >
      {selected ? (
        <p
          className={cn(
            'flex items-center gap-2 text-caption font-medium',
            isFrosted ? 'text-[#2FD3C1]' : 'text-accent-text',
          )}
        >
          <CheckCircle2 size={15} aria-hidden="true" className="shrink-0" />
          Thanks for sharing ({selected}) — anonymous, zero tracking stored.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          <p
            className={cn(
              'text-caption font-medium',
              isFrosted ? 'text-[#A6B6C9]' : 'text-text-muted',
            )}
          >
            How did you find MovePilot? (1-tap anonymous poll, no cookies)
          </p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Discovery source choices">
            {POLL_OPTIONS.map((opt) => (
              <button
                key={opt.source}
                type="button"
                onClick={() => handleVote(opt)}
                className={cn(
                  'rounded-pill border px-2.5 py-1 text-caption font-medium transition-colors',
                  isFrosted
                    ? 'border-white/20 bg-white/[0.06] text-[#EAF1F7] hover:border-[#2FD3C1]/60 hover:bg-[#2FD3C1]/15'
                    : 'border-[color:var(--border-strong)] bg-surface text-text hover:border-[color:var(--accent)] hover:bg-surface-raised',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
