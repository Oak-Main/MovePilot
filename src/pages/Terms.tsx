import { Link } from 'react-router-dom';
import {
  LegalContact,
  LegalEmail,
  LegalHeading,
  LegalPage,
  LegalText,
  legalLinkClass,
} from '@/components/legal/LegalPage';
import { LEGAL } from '@/lib/legal';

/* ==========================================================================
   /terms — Terms of Use.

   Wording source: the owner's legal kit v2 (terms template, no-affiliate variant since 2026-11-17),
   used verbatim wherever it applies, except that the kit's "confirm them with the seller before
   you buy" clause is replaced by the estimates line (owner, 2026-12-25). The sections marked
   NON-KIT (FMCSA records,
   Accounts, Payments) are additions for this site. Each sentence in them
   states only what the code and the live site do today and is awaiting owner
   review. If the behaviour changes, change the sentence and move
   LEGAL.effectiveDate.
   ========================================================================== */

export function Terms() {
  return (
    <LegalPage title="Terms of Use">
      <LegalText>
        {`Effective ${LEGAL.effectiveDate}. These terms govern your use of ${LEGAL.siteName} (${LEGAL.siteUrl}), operated by ${LEGAL.entity}. By using the site you agree to them.`}
      </LegalText>

      <LegalHeading>Information only</LegalHeading>
      <LegalText>
        Content on this site is provided for general information. It is not professional advice.
        Prices, availability and product details change. Calculator results are estimates, not
        quotes.
      </LegalText>

      <LegalHeading>Third-party sites</LegalHeading>
      <LegalText>
        Some links take you to other websites. We are not responsible for the content, products or
        practices of other websites.
      </LegalText>

      {/* NON-KIT section */}
      <LegalHeading>FMCSA records</LegalHeading>
      <LegalText>
        We link to mover records kept by the Federal Motor Carrier Safety Administration (FMCSA).
        Those records may be out of date or incomplete. A record, or our link to it, is not an
        endorsement of any mover by us or by FMCSA. Check a mover&apos;s current status with FMCSA
        before you book.
      </LegalText>

      {/* NON-KIT section */}
      <LegalHeading>Accounts</LegalHeading>
      <LegalText>
        You can use the calculators, the carrier check and the timeline without an account. An
        account is optional; it is needed for the Relocation Vault, and you sign in with an email
        address and a password. What an account stores is set out in the{' '}
        <Link to="/privacy" className={legalLinkClass}>
          Privacy Policy
        </Link>
        . New reminders are turned off; while signed in you can delete reminders you saved earlier.
        To close your account, email <LegalEmail />.
      </LegalText>

      {/* NON-KIT section */}
      <LegalHeading>Payments</LegalHeading>
      <LegalText>
        No payment is taken on this site: every tool, including the Relocation Vault, is free. No payment processor is connected and the site does not ask for or store card details.
      </LegalText>

      <LegalHeading>Use of the site</LegalHeading>
      <LegalText>
        You may read and share links to our pages for personal, non-commercial use. You may not copy
        substantial parts of the site, scrape it in a way that disrupts it, or use it unlawfully.
      </LegalText>

      <LegalHeading>No warranty</LegalHeading>
      <LegalText>
        The site is provided &quot;as is&quot; without warranties of any kind, to the fullest extent
        permitted by law.
      </LegalText>

      <LegalHeading>Limitation of liability</LegalHeading>
      <LegalText>
        {`To the fullest extent permitted by law, ${LEGAL.entity} is not liable for any indirect, incidental or consequential damages arising from your use of the site.`}
      </LegalText>

      <LegalHeading>Governing law</LegalHeading>
      <LegalText>
        {`These terms are governed by the laws of the State of ${LEGAL.governingLaw}, without regard to its conflict-of-law rules.`}
      </LegalText>

      <LegalHeading>Changes</LegalHeading>
      <LegalText>
        We may update these terms. The effective date above shows when they last changed.
      </LegalText>

      <LegalContact />
    </LegalPage>
  );
}
