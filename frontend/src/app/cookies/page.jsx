import Link from "next/link"
import { Shield, FileText, Cookie } from "lucide-react"

export const metadata = {
  title: "Cookie Policy | DS PrimeCart",
  description: "How DS PrimeCart uses cookies for authentication and referral tracking.",
}

export default function CookiePolicyPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Legal &amp; Policies
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          DS PrimeCart — Last updated: January 2025
        </p>
      </div>

      <nav className="mb-8 flex flex-wrap justify-center gap-2">
        <Link
          href="/privacy"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <Shield className="h-4 w-4" /> Privacy Policy
        </Link>
        <Link
          href="/terms"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <FileText className="h-4 w-4" /> Terms of Service
        </Link>
        <Link
          href="/cookies"
          className="inline-flex items-center gap-2 rounded-full border border-red-500 bg-red-50 px-4 py-2 text-sm font-medium text-red-600"
        >
          <Cookie className="h-4 w-4" /> Cookie Policy
        </Link>
      </nav>

      <article className="rounded-2xl border bg-white p-6 shadow-sm sm:p-10">
        <div className="space-y-6">
          <header>
            <h2 className="text-2xl font-bold text-slate-900">Cookie Policy</h2>
            <p className="mt-2 text-sm text-slate-500">
              This policy explains what cookies we use, why we use them, and how you
              can manage them.
            </p>
          </header>

          <Section title="1. What Are Cookies?">
            <p>
              Cookies are small text files stored on your device by your browser.
              They help websites remember your preferences, keep you logged in, and
              track referrals.
            </p>
          </Section>

          <Section title="2. Cookies We Use">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b bg-slate-50 text-left">
                    <th className="p-3 font-semibold">Cookie</th>
                    <th className="p-3 font-semibold">Purpose</th>
                    <th className="p-3 font-semibold">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-3 font-mono text-xs">customer_token</td>
                    <td className="p-3">
                      Keeps you logged in. HTTP-only for security; not accessible to
                      JavaScript.
                    </td>
                    <td className="p-3">7 days</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 font-mono text-xs">ref_code</td>
                    <td className="p-3">
                      Stores a referral or creator reel code when you arrive via a
                      shared link (e.g. <code>/?ref=R-X9A2B4</code>), so the creator
                      can be credited.
                    </td>
                    <td className="p-3">30 days</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Section>

          <Section title="3. Why We Use Cookies">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Authentication:</strong> To keep you logged into your
                account securely.
              </li>
              <li>
                <strong>Referral tracking:</strong> To credit creators when a
                customer purchases through their reel link.
              </li>
              <li>
                <strong>Security:</strong> To help detect and prevent fraudulent
                activity.
              </li>
            </ul>
          </Section>

          <Section title="4. Third-Party Cookies">
            <p>
              Payment processing by Razorpay may set cookies necessary to complete a
              secure transaction. We do not use advertising or tracking cookies from
              third parties.
            </p>
          </Section>

          <Section title="5. Managing Cookies">
            <ul className="list-disc space-y-2 pl-5">
              <li>You can delete or block cookies through your browser settings.</li>
              <li>
                Blocking essential cookies may prevent you from logging in or
                completing a purchase.
              </li>
              <li>
                Clearing your <code>ref_code</code> cookie will remove referral
                credit for a previously clicked link.
              </li>
            </ul>
          </Section>

          <Section title="6. Changes to This Policy">
            <p>
              We may update this Cookie Policy from time to time. Please review this
              page periodically for changes.
            </p>
          </Section>

          <Section title="7. Contact">
            <p>
              Questions? Email us at{" "}
              <a href="mailto:support@dsprimecart.com" className="text-red-600 underline">
                support@dsprimecart.com
              </a>
              .
            </p>
          </Section>
        </div>
      </article>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <section className="border-t pt-5 first:border-t-0 first:pt-0">
      <h3 className="mb-2 text-lg font-semibold text-slate-900">{title}</h3>
      <div className="space-y-2 text-sm leading-relaxed text-slate-600">
        {children}
      </div>
    </section>
  )
}