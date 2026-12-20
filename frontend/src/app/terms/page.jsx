import Link from "next/link"
import { Shield, FileText, Cookie } from "lucide-react"

export const metadata = {
  title: "Terms of Service | DS PrimeCart",
  description: "Terms and conditions for shopping and selling on DS PrimeCart.",
}

export default function TermsOfServicePage() {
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
          className="inline-flex items-center gap-2 rounded-full border border-red-500 bg-red-50 px-4 py-2 text-sm font-medium text-red-600"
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
            <h2 className="text-2xl font-bold text-slate-900">Terms of Service</h2>
            <p className="mt-2 text-sm text-slate-500">
              By accessing or using DS PrimeCart, you agree to the following terms.
              Please read them carefully.
            </p>
          </header>

          <Section title="1. About Us">
            <p>
              DS PrimeCart is an e-commerce platform offering products for purchase
              across India. We also operate a Creator Program that allows users to
              share product reels and earn commissions on referred sales.
            </p>
          </Section>

          <Section title="2. Account & Login">
            <ul className="list-disc space-y-2 pl-5">
              <li>You must provide a valid email and phone number to create an account via OTP verification.</li>
              <li>You are responsible for keeping your account information accurate and up to date.</li>
              <li>You may not create multiple accounts to abuse referral or commission benefits.</li>
            </ul>
          </Section>

          <Section title="3. Orders & Pricing">
            <ul className="list-disc space-y-2 pl-5">
              <li>All prices are listed in Indian Rupees (₹) and include applicable taxes unless stated otherwise.</li>
              <li>We reserve the right to cancel orders in case of pricing errors, stock unavailability, or suspected fraud.</li>
              <li>Order confirmation does not guarantee availability until the order is dispatched.</li>
            </ul>
          </Section>

          <Section title="4. Delivery">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                We ship through our logistics partner <strong>Delhivery</strong>.
              </li>
              <li>
                <strong>Estimated delivery time: 4–7 business days</strong> from
                dispatch, depending on your location.
              </li>
              <li>
                Delivery timelines may be affected by weather, courier delays, or
                circumstances beyond our control.
              </li>
              <li>
                Please ensure someone is available to receive the package at the
                provided address.
              </li>
            </ul>
          </Section>

          <Section title="5. Returns & Refunds">
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <strong>Important:</strong> Returns are accepted <strong>only for wrong or defective products</strong>.
            </div>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                You must record a clear <strong>unboxing / product opening video</strong>{" "}
                before opening the package. This video is <strong>mandatory</strong>{" "}
                to claim a return for a wrong or defective item.
              </li>
              <li>
                The video must clearly show the shipping label, the sealed package,
                and the unboxing of the product in one continuous shot.
              </li>
              <li>
                Return requests must be raised within <strong>48 hours</strong> of
                delivery, along with the unboxing video as proof.
              </li>
              <li>
                Products must be returned in their original packaging with all
                accessories and tags intact.
              </li>
              <li>
                We reserve the right to reject return requests where the video is
                missing, edited, or does not clearly show the issue.
              </li>
              <li>
                Approved refunds are processed to the original payment method or as
                store credit within 5–7 business days after inspection.
              </li>
            </ul>
          </Section>

          <Section title="6. Creator Program & Commissions">
            <ul className="list-disc space-y-2 pl-5">
              <li>Creators can add social media reel links to generate unique tracking codes.</li>
              <li>Commission is calculated on the first successful order made through your reel link.</li>
              <li>Self-referrals, fake orders, or abusive behavior will result in commission cancellation.</li>
              <li>Commission payouts are subject to order delivery confirmation and our return window.</li>
              <li>We reserve the right to modify commission rates with notice.</li>
            </ul>
          </Section>

          <Section title="7. Payments">
            <ul className="list-disc space-y-2 pl-5">
              <li>We accept Cash on Delivery (COD) and online payments via Razorpay.</li>
              <li>Online payments are processed securely; we do not store payment credentials.</li>
            </ul>
          </Section>

          <Section title="8. Prohibited Activities">
            <ul className="list-disc space-y-2 pl-5">
              <li>Using the platform for fraudulent orders or fake referrals.</li>
              <li>Attempting to gain unauthorized access to other accounts or systems.</li>
              <li>Misusing returns or submitting fabricated unboxing videos.</li>
            </ul>
          </Section>

          <Section title="9. Limitation of Liability">
            <p>
              DS PrimeCart is not liable for indirect, incidental, or consequential
              damages arising from the use of our services, to the maximum extent
              permitted by law.
            </p>
          </Section>

          <Section title="10. Governing Law">
            <p>
              These Terms are governed by the laws of India. Any disputes shall be
              subject to the exclusive jurisdiction of the courts in India.
            </p>
          </Section>

          <Section title="11. Contact">
            <p>
              For questions about these Terms, contact us at{" "}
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