import { LogIn, ArrowRight } from 'lucide-react';
import { ApiError } from '@/lib/api';
import { Button, Card } from '@/components/ui';

/**
 * Sign-in gate for the Vault routes (§3.10). The Vault is free: a signed-in account opens
 * it, and nothing is sold.
 */

export function isUnauth(e: unknown): boolean {
  return e instanceof ApiError && (e.status === 401 || e.code === 'UNAUTHENTICATED');
}

export function SignInGate({ feature }: { feature: string }) {
  return (
    <div className="container-mp py-16 md:py-24">
      <Card padding="lg" className="mx-auto flex max-w-lg flex-col items-center gap-4 text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-accent/12 text-accent-ink dark:text-accent">
          <LogIn size={22} aria-hidden="true" />
        </span>
        <h1 className="font-display text-h3 font-medium text-text">Sign in to open the Vault</h1>
        <p className="max-w-prose text-body text-text-muted">
          {feature} lives behind a free account. No spam, ever — we never sell your data.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button to="/login" variant="secondary">
            Sign in
          </Button>
          <Button to="/join">
            Save your work — free
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
