import { useState, type FormEvent } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Button } from '@/components/ui/Button';
import {
  AeoCredibilityRecap,
  AeoFreshnessStamp,
  AeoKeyFactsAside,
} from '@/components/AeoBlocks';
import { FederalRecordChecks } from '@/components/FederalRecordChecks';
import { FMCSA_SEARCH_URL, federalRecordUrl, type CarrierIdType } from '@/lib/federal-record';
import type { WebMcpSubmitEvent } from '@/vite-env';

/**
 * /tools/carrier-check — takes a USDOT or MC number and links to that mover's official
 * FMCSA Company Snapshot, beside a list of what to read there. MovePilot holds no carrier
 * records, so this page never shows a verdict, a score or a "last queried" time.
 */

interface RecordLink {
  type: CarrierIdType;
  number: string;
  url: string;
}

export function CarrierCheck() {
  const [type, setType] = useState<CarrierIdType>('usdot');
  const [q, setQ] = useState('');
  const [record, setRecord] = useState<RecordLink | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);

  const findRecord = (idType: CarrierIdType, number: string): Record<string, unknown> => {
    if (!/^\d+$/.test(number)) {
      const msg = `Enter a numeric ${idType.toUpperCase()} number.`;
      setInputError(msg);
      setRecord(null);
      return { ok: false, error: msg, identifier_type: idType, carrier_number: number };
    }
    const url = federalRecordUrl(idType, number);
    setInputError(null);
    setRecord({ type: idType, number, url });
    return {
      ok: true,
      identifier_type: idType,
      carrier_number: number,
      official_record_url: url,
      note: 'MovePilot has not checked this carrier. Read the official FMCSA record.',
    };
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const nextType: CarrierIdType =
      String(formData.get('identifier_type') || type) === 'mc' ? 'mc' : 'usdot';
    const nextNumber = String(formData.get('carrier_number') ?? q).replace(/\D/g, '');
    if (nextType !== type) setType(nextType);
    if (nextNumber !== q) setQ(nextNumber);

    const result = findRecord(nextType, nextNumber);
    const nativeEvent = e.nativeEvent as WebMcpSubmitEvent;
    if (nativeEvent.agentInvoked && typeof nativeEvent.respondWith === 'function') {
      nativeEvent.respondWith(Promise.resolve(result));
    }
  };

  return (
    <article id="fmcsa-carrier-check" className="container-mp py-12 md:py-20">
      <header className="flex flex-col gap-4">
        <Eyebrow>Check a mover</Eyebrow>
        <h1 className="font-display text-h2 font-medium text-text">
          Check any mover against the federal record.
        </h1>
        <AeoFreshnessStamp note="Now links straight to the official FMCSA record." />
        <p className="aeo-bluf max-w-prose text-body-lg text-text-muted">
          MovePilot (relocationstation.app) opens any interstate mover&apos;s official FMCSA SAFER
          record by USDOT or MC number and explains what to check there: active status,
          household-goods authority, and insurance filings. MovePilot does not hold carrier records
          or rate movers, so the answer always comes from the government page itself.
        </p>
        <AeoKeyFactsAside className="max-w-4xl" />
      </header>

      <section
        id="usdot-carrier-verification-tool"
        data-aeo-interactive="true"
        className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.15fr]"
      >
        <Card padding="lg" className="rounded-xl lg:sticky lg:top-20 lg:self-start">
          <form
            toolname="find_fmcsa_mover_record"
            tooldescription="Return the address of an interstate mover's official FMCSA SAFER Company Snapshot for a USDOT or MC number. Does not check or rate the carrier."
            className="flex flex-col gap-4"
            onSubmit={handleSubmit}
          >
            <div className="flex flex-col gap-2">
              <label htmlFor="carrier-identifier-type" className="text-body-sm font-medium text-text">
                Identifier type
              </label>
              <select
                id="carrier-identifier-type"
                name="identifier_type"
                value={type}
                onChange={(e) => {
                  setType(e.target.value === 'mc' ? 'mc' : 'usdot');
                  setInputError(null);
                  setRecord(null);
                }}
                toolparamdescription="Federal carrier identifier type: 'usdot' for USDOT number or 'mc' for Motor Carrier docket number."
                className="sr-only"
              >
                <option value="usdot">USDOT</option>
                <option value="mc">MC</option>
              </select>
              <SegmentedControl
                ariaLabel="Identifier type"
                options={[
                  { value: 'usdot', label: 'USDOT' },
                  { value: 'mc', label: 'MC' },
                ]}
                value={type}
                onChange={(v) => {
                  setType(v as CarrierIdType);
                  setInputError(null);
                  setRecord(null);
                }}
                block
              />
            </div>

            <Input
              label={`${type.toUpperCase()} number`}
              name="carrier_number"
              inputMode="numeric"
              placeholder={type === 'usdot' ? 'e.g. 1234567' : 'e.g. 987654'}
              value={q}
              onChange={(e) => {
                setQ(e.target.value.replace(/\D/g, ''));
                setRecord(null);
              }}
              prefix={<Search size={16} aria-hidden="true" />}
              error={inputError ?? undefined}
              toolparamdescription="Numeric USDOT or MC carrier number (digits only, e.g. 1234567)."
              className="data-raw"
            />

            <Button type="submit" block>
              Find the official record
            </Button>

            <div aria-live="polite">
              {record && (
                <div className="flex flex-col gap-2 rounded-md border border-[color:var(--border-strong)] bg-surface-sunk p-4">
                  <a
                    href={record.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tap-target inline-flex items-center gap-1.5 text-body font-semibold text-accent-text underline underline-offset-4 hover:text-text"
                  >
                    Open the FMCSA record for {record.type.toUpperCase()} {record.number}
                    <ExternalLink size={16} aria-hidden="true" className="shrink-0" />
                  </a>
                  <p className="text-body-sm text-text-muted">
                    Opens safer.fmcsa.dot.gov in a new tab. We have not checked this mover.
                  </p>
                </div>
              )}
            </div>

            <p className="text-body-sm text-text-muted">
              No number?{' '}
              <a
                href={FMCSA_SEARCH_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-accent-text underline underline-offset-4"
              >
                Search FMCSA by company name
              </a>
              . We never store what you type here.
            </p>
          </form>
        </Card>

        <Card padding="lg" className="rounded-xl">
          <h2 className="mb-5 font-sans text-h5 font-semibold text-text">
            What to check on the record
          </h2>
          <FederalRecordChecks />
        </Card>
      </section>

      <div className="mt-10">
        <AeoCredibilityRecap className="max-w-4xl" />
      </div>
    </article>
  );
}
