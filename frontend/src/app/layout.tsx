import type { Metadata } from "next";
import "./globals.css";
import { Geist, Geist_Mono, Poppins } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/store/header";
import { Footer } from "@/components/store/footer";
import { Newsletter } from "@/components/store/newsletter";
import toast, { Toaster } from 'react-hot-toast';
import { CartDrawer } from "@/components/store/cart-drawer";
import { WishlistDrawer } from "@/components/store/wishlist-drawer";
import { CustomerAuthProvider } from "@/lib/customer-auth-context"
import { QuickCheckoutModal } from "@/components/checkout/QuickCheckoutModal";
import Script from "next/script";
import { Suspense } from "react"
import { ReferralCapture } from "@/components/referral-capture"
import FloatingWhatsApp from "@/components/store/FloatingWhatsApp"
import Head from "next/head";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://dsprimecart.vercel.app"),
  title: {
    default: "DS PrimeCart | Modern Kitchen & Home Essentials",
    template: "%s | DS PrimeCart",
  },
  description:
    "Shop modern kitchen essentials, storage containers, organizers and home accessories at DS PrimeCart. Quality products at affordable prices, with 7-day returns.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  openGraph: {
    title: "DS PrimeCart | Modern Kitchen & Home Essentials",
    description:
      "Modern kitchen essentials, storage sets and home accessories at affordable prices.",
    url: "/",
    siteName: "DS PrimeCart",
    images: [{ url: "/logo.png", width: 1200, height: 630 }],
    locale: "en_IN",
    type: "website",
  },
};




export default function RootLayout({ children }: LayoutProps<"/">) {
  
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${poppins.variable} h-full antialiased font-poppins`}
    > 

 
     
      <body className="" suppressHydrationWarning >
      
        <CustomerAuthProvider>
           <Suspense fallback={null}>
          <ReferralCapture />
        </Suspense>
         <Header />
        {children}
        <Newsletter />
        <Footer />
        <CartDrawer />
        <WishlistDrawer />
        <Toaster />
        </CustomerAuthProvider>
        <FloatingWhatsApp
          phone="918287589166" // 👈 your WhatsApp number with country code
          businessName="DS PrimeCart"
          message="Hi DS PrimeCart! I have a question about a product."
        />

           <Script
          src="https://checkout.razorpay.com/v1/magic-checkout.js" 
          strategy="afterInteractive" 
        />

        </body>
       
      
    </html>
  );
}
