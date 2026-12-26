import { Link } from 'react-router-dom';
import {
  LegalContact,
  LegalEmail,
  LegalHeading,
  LegalList,
  LegalPage,
  LegalText,
  legalLinkClass,
} from '@/components/legal/LegalPage';
import { LEGAL } from '@/lib/legal';

/* ==========================================================================
   /privacy — Privacy Policy.

   Wording source: the owner's legal kit v2 (privacy template, no-affiliate
   variant since 2026-11-17), used verbatim wherever it applies. Paragraphs marked NON-KIT are
   additions for a site with accounts. Each one states only what the code and
   the live site do today (see the pull request that added this page for the
   evidence) and is awaiting owner review. If the behaviour changes — a payment
   processor, an email or SMS provider, account deletion in the app — change
   the matching sentence here and move LEGAL.effectiveDate.
   ========================================================================== */

export function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <LegalText>
        {`Effective ${LEGAL.effectiveDate}. This policy explains what ${LEGAL.siteName} (${LEGAL.siteUrl}), operated by ${LEGAL.entity}, collects when you visit, and what you can do about it.`}
      </LegalText>

      <LegalHeading>What we collect</LegalHeading>
      <LegalText>
        {/* NON-KIT (first sentence; replaces the kit's "We do not ask you to create an account.") */}
        You can use the calculators, the carrier check and the timeline without an account. When you visit, our
        hosting and security provider (Cloudflare) processes technical data such as your IP address,
        browser type and the pages you request, to deliver and protect the site. We use the
        following analytics tools to understand which pages are read:
      </LegalText>
      <LegalList items={[...LEGAL.analytics]} />
      <LegalText>
        These tools may set cookies or similar identifiers and collect usage data such as pages
        viewed, approximate location derived from IP address, device type and referring site.
      </LegalText>
      {/* NON-KIT */}
      <LegalText>
        Google Analytics 4 is loaded through Cloudflare Zaraz, which sets a cookie named
        cf_zaraz_client.
      </LegalText>
      {/* NON-KIT: written by the site's edge Worker, which is not in this repository. */}
      <LegalText>
        We also keep a log of some visits: requests by AI crawlers and assistants, visits that
        arrive from AI services, requests that ask for a page as plain text (Markdown) and answers
        to the &ldquo;How did you find MovePilot?&rdquo; poll. Depending on the visit, an entry
        holds the time, the page, your browser&apos;s identification text (user agent), the AI site
        you came from or your poll answer. The log does not include your IP address.
      </LegalText>

      {/* NON-KIT section */}
      <LegalHeading>Do Not Track and Global Privacy Control</LegalHeading>
      <LegalText>
        This site does not respond to Do Not Track or Global Privacy Control signals. The analytics
        tools above run the same way whether or not your browser sends one.
      </LegalText>

      {/* NON-KIT section */}
      <LegalHeading>Tracking across websites</LegalHeading>
      <LegalText>
        This site loads no advertising or social-media trackers. The cf_zaraz_client cookie is set
        for this site only and lasts up to one year, so other websites cannot read it. Cloudflare
        sends analytics data to Google from its own servers, including your IP address, your browser
        type and the address of the page. Google handles that data under its own terms and settings.
      </LegalText>

      {/* NON-KIT section */}
      <LegalHeading>Accounts</LegalHeading>
      <LegalText>
        An account is optional. If you create one, we store your email address and a salted hash of
        your password; we do not store the password itself. Sign-in is by email address and password
        only.
      </LegalText>
      <LegalText>
        When you sign in, the site issues a random session token. Your browser keeps it in local
        storage, not in a cookie, and sends it with each request; we store a hash of the token, when
        it was created and when it was last used. The token has no set expiry and stays valid until
        you sign out.
      </LegalText>
      <LegalText>
        If you save an inventory without an account, the site issues the same kind of token with no
        email address attached. Your browser&apos;s local storage also holds your theme choice and
        whether the Project Pass is unlocked.
      </LegalText>
      <LegalText>
        If you use the timeline, your move date is sent to our server to work out the task dates and
        is not stored there. The plan and the tasks you tick stay in your browser&apos;s local
        storage until you clear the plan on that page.
      </LegalText>
      <LegalText>
        To slow down password guessing, we count sign-in and sign-up attempts. The count is kept
        under a keyed hash made from your IP address and the email address tried, not the addresses
        themselves. Counts older than a day are removed the next time someone signs in or signs up.
      </LegalText>

      {/* NON-KIT section */}
      <LegalHeading>What you save</LegalHeading>
      <LegalText>If you choose to save your work, we store what you enter:</LegalText>
      <LegalList
        items={[
          'Inventories: the name of the inventory, the items and quantities in it, and the calculated volume totals.',
          'Relocation Vault quotes: the mover’s name, its USDOT number if you enter one, the quoted price, weight and volume, and any quote text you paste in.',
          'Reminders saved earlier: the reminder text, the phone number you entered and the time you chose. We keep them until you delete them or ask us to.',
          'Project Pass: whether the pass is unlocked on your account and when it was unlocked.',
        ]}
      />
      {/* NON-KIT */}
      <LegalText>
        New reminders are turned off, so the site no longer asks for your phone number.
      </LegalText>

      {/* NON-KIT section */}
      <LegalHeading>Who processes and receives it</LegalHeading>
      <LegalText>
        Account data and saved items are stored with Cloudflare, Inc., which hosts the site and its
        database.
      </LegalText>
      {/* NON-KIT */}
      <LegalText>
        Data is shared with two companies to run and measure the site: Cloudflare (hosting,
        security, database and analytics) and Google (analytics). We do not pass it to movers or
        brokers, and the site shows no advertising. If you open a mover&apos;s FMCSA record, your
        browser sends the USDOT or MC number to FMCSA&apos;s website.
      </LegalText>
      <LegalText>
        The site does not send email or text messages today, and no email or text-message provider
        receives your data.
      </LegalText>
      <LegalText>
        No payment is taken on this site today: the Project Pass is a free preview, no payment processor is connected and the site does not ask for or store card details.
      </LegalText>

      <LegalHeading>Partner links</LegalHeading>
      {/* NON-KIT */}
      <LegalText>
        A partner link, also called an affiliate link, is a link to another company that may pay us
        when you use it, for example when you book its service. No company pays us for links or
        referrals today.
      </LegalText>
      <LegalText>
        This site carries no affiliate links. If that changes, this policy will say so before any
        such link appears.
      </LegalText>
      {/* NON-KIT */}
      <LegalText>
        The site has a redirect address for partner links, but no page links to it. It only sends
        you to destinations on a fixed list, which today holds one website, www.hireahelper.com. If
        you open it for that website, we record which partner, the destination address, any page
        label in the link and the time, and then send you there. A request for any other
        destination is refused and is not added to that record.
      </LegalText>

      <LegalHeading>How we use information</LegalHeading>
      <LegalText>
        We use this information to run, secure and improve the site and to understand which content
        is useful. We do not sell your personal information.
      </LegalText>

      <LegalHeading>Your rights</LegalHeading>
      <LegalText>
        Depending on where you live, including California under the CCPA as amended by the CPRA, you
        may have the right to know what personal information we hold about you, to ask us to delete
        or correct it, and to opt out of its sale or sharing. We do not sell personal information.
        To make a request, contact us at the address below; we will not discriminate against you for
        exercising these rights.
      </LegalText>

      {/* NON-KIT section */}
      <LegalHeading>Deleting your data</LegalHeading>
      <LegalText>
        To ask us to delete your account and everything saved under it, email <LegalEmail />.
      </LegalText>
      <LegalText>
        In the app you can delete saved inventories from the dashboard and quotes from the
        Relocation Vault. The &ldquo;Delete saved inventories&rdquo; control in Settings deletes your saved
        inventories and signs you out; it does not delete the account itself, Vault quotes
        or reminders.
      </LegalText>
      <LegalText>
        While signed in you can delete each saved reminder, including its phone number, on the{' '}
        <Link to="/dashboard/alerts" className={legalLinkClass}>
          saved reminders page
        </Link>
        . You can also ask us to delete them by emailing <LegalEmail />.
      </LegalText>

      <LegalHeading>Children</LegalHeading>
      <LegalText>
        This site is not directed to children under 13, and we do not knowingly collect personal
        information from them.
      </LegalText>

      <LegalHeading>Changes</LegalHeading>
      <LegalText>
        We may update this policy. The effective date above shows when it last changed.
      </LegalText>

      <LegalContact />
    </LegalPage>
  );
}
