import Link from "next/link"
import { Mail, MapPin, Phone } from "lucide-react"
import { siInstagram, siFacebook, siX, siYoutube } from "simple-icons"

const shopLinks = [
  { label: "All Products", href: "/products" },
  { label: "New Arrivals", href: "/products?sort=newest" },
  { label: "Best Sellers", href: "/products/bestseller" },
  { label: "All Categories", href: "/products" },
]

const companyLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/" },
  { label: "Creators", href: "/creator" },
  { label: "Contact", href: "https://wa.me/918287589166" },
]

const supportLinks = [
  { label: "Help Center", href: "/help" },
  { label: "Shipping & Returns", href: "/shipping" },
  { label: "Track Order", href: "/track" },
  { label: "FAQ", href: "/faq" },
]

const legalLinks = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Cookie Policy", href: "/cookies" },
]

const socials = [
  { label: "Instagram", href: "https://instagram.com", icon: siInstagram },
  { label: "Facebook", href: "https://facebook.com", icon: siFacebook },
  { label: "Twitter", href: "https://twitter.com", icon: siX },
  { label: "YouTube", href: "https://youtube.com", icon: siYoutube },
]

export function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-white/10">
      <div className="container mx-auto px-4 sm:px-6 md:px-8">
        {/* Main grid */}
        <div className="grid grid-cols-1 gap-8 py-10 sm:grid-cols-2 sm:gap-10 sm:py-12 lg:grid-cols-6 lg:py-14">
          {/* Brand column (spans 2 on lg) */}
          <div className="sm:col-span-2 lg:col-span-2">
            <Link
              href="/"
              className="inline-block text-xl font-bold text-white mb-3"
            >
              DS PrimeCart
            </Link>
            <p className="text-sm text-slate-400 max-w-xs mb-5">
              Premium gear for people who care about how things are made.
              Designed to last, built to be used.
            </p>

            {/* Contact */}
            {/* <ul className="space-y-2 text-sm mb-5">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-500 shrink-0" />
                <a
                  href="mailto:info@dsprimecart.com"
                  className="hover:text-white break-all"
                >
                  info@dsprimecart.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-slate-500 shrink-0" />
                <a href="tel:+918287589166" className="hover:text-white">
                  +91 8287589166
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                <span>New Delhi, India</span>
              </li>
            </ul> */}

            {/* Socials */}
            <div className="flex items-center gap-3">
              {socials.map(({ label, href, icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 hover:bg-white/15 transition-colors"
                >
                  <svg
                    role="img"
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <title>{icon.title}</title>
                    <path d={icon.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Link columns — 2-up on mobile, 4-up from sm */}
          <div className="grid grid-cols-2 gap-8 sm:col-span-2 sm:grid-cols-4 lg:col-span-4 lg:grid-cols-4">
            <div>
              <h3 className="text-sm font-semibold text-white mb-4">Shop</h3>
              <ul className="space-y-4 text-sm">
                {shopLinks.map((link, i) => (
                  <li key={link.href + i}>
                    <Link
                      href={link.href}
                      className="hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-4">Company</h3>
              <ul className="space-y-4 text-sm">
                {companyLinks.map((link , i) => (
                  <li key={link.href + i}>
                    <Link
                      href={link.href}
                      className="hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

         

            <div>
              <h3 className="text-sm font-semibold text-white mb-4">Legal</h3>
              <ul className="space-y-4 text-sm">
                {legalLinks.map((link , i) => (
                  <li key={link.href + i}>
                    <Link
                      href={link.href}
                      className="hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

                   <div>
              <h3 className="text-sm font-semibold text-white mb-4">Support</h3>
              <ul className="space-y-4 text-sm">

                  <ul className="space-y-2 text-sm mb-5">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-500 shrink-0" />
                <a
                  href="mailto:info@dsprimecart.com"
                  className="hover:text-white break-all"
                >
                  info@dsprimecart.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-slate-500 shrink-0" />
                <a href="tel:+918287589166" className="hover:text-white">
                  +91 8287589166
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                <span>New Delhi, India</span>
              </li>
            </ul>

                {/* {supportLinks.map((link , i) => (
                  <li key={link.href + i}>
                    <Link
                      href={link.href}
                      className="hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))} */}
              </ul>
            </div>

          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 py-6 flex flex-col items-center gap-3 text-center text-xs text-slate-400 sm:flex-row sm:justify-between sm:gap-4 sm:text-left">
          <p>© 2026 My Store. All rights reserved.</p>

          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}