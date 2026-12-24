export type CarrierIdType = 'usdot' | 'mc';

/** FMCSA's own search page for company records. */
export const FMCSA_SEARCH_URL = 'https://safer.fmcsa.dot.gov/CompanySnapshot.aspx';

/**
 * Address of one mover's official FMCSA Company Snapshot. MovePilot holds no carrier
 * records, so the site sends people here instead of showing a result of its own.
 */
export function federalRecordUrl(type: CarrierIdType, number: string): string {
  const params = new URLSearchParams({
    searchtype: 'ANY',
    query_type: 'queryCarrierSnapshot',
    query_param: type === 'usdot' ? 'USDOT' : 'MC_MX',
    query_string: number,
  });
  return `https://safer.fmcsa.dot.gov/query.asp?${params.toString()}`;
}

/** What to look for on the federal page, in its own wording. */
export const FEDERAL_RECORD_CHECKS: ReadonlyArray<{ title: string; body: string }> = [
  {
    title: 'USDOT status',
    body: 'It should say ACTIVE, with no out-of-service date.',
  },
  {
    title: 'Operating authority',
    body: 'It should list “Motor Carrier of Household Goods”. “Broker of Household Goods” alone means the company arranges moves and does not drive the truck.',
  },
  {
    title: 'Licensing and insurance',
    body: 'Follow the Licensing & Insurance link on the record to see the insurance filings.',
  },
  {
    title: 'Name and address',
    body: 'They should match your written estimate and the company you spoke to.',
  },
];
