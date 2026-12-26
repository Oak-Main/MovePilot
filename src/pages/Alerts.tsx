import { useEffect, useState, type ReactNode } from 'react';
import { BellRing, Check, AlertTriangle, XCircle, Clock, Trash2 } from 'lucide-react';
import { api, ApiError, type VaultAlert } from '@/lib/api';
import { Button, Card, Badge, Eyebrow, Skeleton, type BadgeTone } from '@/components/ui';
import { SignInGate, isUnauth } from '@/components/vault/VaultGate';

/**
 * /dashboard/alerts (§3.10) — saved reminders. New reminders are switched off because the site
 * sends no text messages. GET /api/vault/alerts lists the signed-in user's reminders (status as
 * an icon+label chip) and DELETE /api/vault/alerts/:id removes one, phone number included.
 * Neither needs the Project Pass. Loading skeleton / empty / error states.
 */

function errMsg(e: unknown): string {
  return e instanceof ApiError ? e.message : 'Something went wrong — please try again.';
}
function fmtWhen(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

const STATUS: Record<VaultAlert['status'], { tone: BadgeTone; icon: ReactNode; label: string }> = {
  scheduled: { tone: 'neutral', icon: <BellRing />, label: 'Not sent' },
  sent: { tone: 'success', icon: <Check />, label: 'Sent' },
  failed: { tone: 'danger', icon: <AlertTriangle />, label: 'Failed' },
  cancelled: { tone: 'neutral', icon: <XCircle />, label: 'Cancelled' },
};

export function Alerts() {
  const [alerts, setAlerts] = useState<VaultAlert[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [signedOut, setSignedOut] = useState(false);
  const [reload, setReload] = useState(0);

  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    setError(null);
    setSignedOut(false);
    api.vault
      .listAlerts()
      .then((d) => setAlerts(d.alerts))
      .catch((e) => {
        if (ctrl.signal.aborted) return;
        if (isUnauth(e)) setSignedOut(true);
        else setError(errMsg(e));
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });
    return () => ctrl.abort();
  }, [reload]);

  const remove = async (alertId: string) => {
    setDeletingId(alertId);
    setDeleteError(null);
    try {
      await api.vault.deleteAlert(alertId);
      setAlerts((prev) => (prev ?? []).filter((a) => a.id !== alertId));
      setConfirmingId(null);
    } catch (err) {
      if (isUnauth(err)) setSignedOut(true);
      else setDeleteError(errMsg(err));
    } finally {
      setDeletingId(null);
    }
  };

  if (signedOut) return <SignInGate feature="Your list of saved reminders" />;

  return (
    <div className="container-mp py-12 md:py-20">
      <header className="flex flex-col gap-3">
        <Eyebrow className="!text-copper-ink">Relocation Vault</Eyebrow>
        <h1 className="flex items-center gap-2.5 font-display text-h2 font-medium text-text">
          <BellRing size={28} aria-hidden="true" className="text-copper" />
          Saved reminders
        </h1>
        <p className="max-w-prose text-body-lg text-text-muted">
          New reminders are turned off. MovePilot does not send text messages, so it no longer asks
          for a phone number. You can delete a reminder you saved earlier, along with its phone
          number.
        </p>
      </header>

      <Card padding="lg" className="mt-10 max-w-3xl rounded-xl">
        <h2 className="mb-4 text-h5 font-semibold text-text">Your reminders</h2>
        {loading && !alerts ? (
          <div aria-busy="true" className="flex flex-col gap-3">
            <span className="sr-only">Loading your reminders…</span>
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-start gap-3">
            <p className="flex items-center gap-2 text-body-sm text-[color:var(--danger)]">
              <AlertTriangle size={16} aria-hidden="true" />
              Couldn&apos;t load your reminders. {error}
            </p>
            <Button size="sm" variant="secondary" onClick={() => setReload((n) => n + 1)}>
              Retry
            </Button>
          </div>
        ) : alerts && alerts.length > 0 ? (
          <ul className="flex flex-col divide-y divide-[color:var(--border)]">
            {alerts.map((a) => {
              const s = STATUS[a.status] ?? STATUS.scheduled;
              return (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-body font-medium text-text">{a.task_title}</p>
                    <p className="flex items-center gap-1.5 text-caption text-text-faint tabular">
                      <Clock size={13} aria-hidden="true" />
                      {fmtWhen(a.send_at)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={s.tone} icon={s.icon}>
                      {s.label}
                    </Badge>
                    {confirmingId === a.id ? (
                      <>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="!text-[color:var(--danger)]"
                          loading={deletingId === a.id}
                          onClick={() => remove(a.id)}
                        >
                          Confirm delete
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          autoFocus
                          onClick={() => setConfirmingId(null)}
                        >
                          Keep
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        aria-label={`Delete reminder: ${a.task_title}`}
                        onClick={() => {
                          setDeleteError(null);
                          setConfirmingId(a.id);
                        }}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                        Delete
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <BellRing size={28} aria-hidden="true" className="text-text-faint" />
            <p className="text-body text-text-muted">You have no saved reminders.</p>
          </div>
        )}
        {deleteError && (
          <p
            role="alert"
            className="mt-3 flex items-center gap-1.5 text-body-sm text-[color:var(--danger)]"
          >
            <AlertTriangle size={15} aria-hidden="true" />
            Couldn&apos;t delete that reminder. {deleteError}
          </p>
        )}
      </Card>
    </div>
  );
}
