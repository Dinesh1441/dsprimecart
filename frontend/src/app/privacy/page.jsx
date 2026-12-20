import Link from "next/link"
import { Shield, FileText, Cookie } from "lucide-react"

export const metadata = {
  title: "Privacy Policy | DS PrimeCart",
  description:
    "How DS PrimeCart collects, uses, and protects your personal information.",
}

export default function PrivacyPolicyPage() {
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
          className="inline-flex items-center gap-2 rounded-full border border-red-500 bg-red-50 px-4 py-2 text-sm font-medium text-red-600"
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
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <Cookie className="h-4 w-4" /> Cookie Policy
        </Link>
      </nav>

      <article className="rounded-2xl border bg-white p-6 shadow-sm sm:p-10">
        <div className="space-y-6">
          <header>
            <h2 className="text-2xl font-bold text-slate-900">Privacy Policy</h2>
            <p className="mt-2 text-sm text-slate-500">
              This Privacy Policy explains how DS PrimeCart (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;)
              collects, uses, stores, and protects your information when you use our
              website and services.
            </p>
          </header>

          <Section title="1. Information We Collect">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Account details:</strong> Name, email address, phone number,
                and delivery addresses you provide during checkout.
              </li>
              <li>
                <strong>Order details:</strong> Products purchased, order value,
                payment method (Cash on Delivery or online via Razorpay), and
                delivery status.
              </li>
              <li>
                <strong>Payment information:</strong> Online payments are processed
                securely by Razorpay. We do not store your card or UPI details on
                our servers.
              </li>
              <li>
                <strong>Creator / referral data:</strong> Social media reel links,
                referral codes, and commission records if you participate in our
                Creator program.
              </li>
              <li>
                <strong>Technical data:</strong> IP address, browser type, device
                information, and cookies required for authentication and referral
                tracking.
              </li>
            </ul>
          </Section>

          <Section title="2. How We Use Your Information">
            <ul className="list-disc space-y-2 pl-5">
              <li>To create and manage your customer account via OTP login.</li>
              <li>To process and deliver your orders through our logistics partner, <strong>Delhivery</strong>.</li>
              <li>To send order confirmations, delivery updates, and OTP verification emails.</li>
              <li>To handle return requests for wrong or defective products.</li>
              <li>To calculate and credit creator commissions.</li>
              <li>To prevent fraud, including self-referral abuse.</li>
              <li>To comply with legal obligations.</li>
            </ul>
          </Section>

          <Section title="3. Cookies">
            <p>
              We use essential cookies for login sessions and to store referral /
              reel tracking codes (for up to 30 days). For full details, please read
              our{" "}
              <Link href="/legal/cookies" className="font-medium text-red-600 underline">
                Cookie Policy
              </Link>
              .
            </p>
          </Section>

          <Section title="4. Sharing of Information">
            <p>We share data only with trusted service providers, including:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li><strong>Delhivery</strong> — for shipping and delivery (name, phone, address).</li>
              <li><strong>Razorpay</strong> — for secure online payment processing.</li>
              <li><strong>Email / OTP service providers</strong> — to send verification codes.</li>
            </ul>
            <p className="mt-2">
              We never sell your personal information to third parties.
            </p>
          </Section>

          <Section title="5. Data Retention">
            <p>
              Order records are retained as long as required for customer support,
              returns, accounting, and legal compliance. Referral cookies expire
              after 30 days.
            </p>
          </Section>

          <Section title="6. Your Rights">
            <p>
              You may request access to, correction of, or deletion of your personal
              data by contacting us at{" "}
              <a href="mailto:support@dsprimecart.com" className="text-red-600 underline">
                support@dsprimecart.com
              </a>
              .
            </p>
          </Section>

          <Section title="7. Security">
            <p>
              We use industry-standard measures, including HTTP-only authentication
              cookies and encrypted connections, to protect your data. However, no
              method of transmission over the internet is 100% secure.
            </p>
          </Section>

          <Section title="8. Children's Privacy">
            <p>
              Our services are not intended for children under 13. We do not
              knowingly collect data from children.
            </p>
          </Section>

          <Section title="9. Changes to This Policy">
            <p>
              We may update this Privacy Policy from time to time. Changes will be
              posted on this page with an updated date.
            </p>
          </Section>

          <Section title="10. Contact Us">
            <p>
              DS PrimeCart — Email:{" "}
              <a href="mailto:support@dsprimecart.com" className="text-red-600 underline">
                support@dsprimecart.com
              </a>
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