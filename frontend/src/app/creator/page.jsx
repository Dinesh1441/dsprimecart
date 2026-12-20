"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCustomerAuth } from "@/lib/customer-auth-context"
import { QuickCheckoutModal } from "@/components/checkout/QuickCheckoutModal"
import { 
  Heart, 
  Camera, 
  Send, 
  Sparkles, 
  Coins, 
  MessageCircle,
  ArrowRight
} from "lucide-react"
import Image from "next/image"
import { useState } from "react"

export default function CreatorsPage() {
  const router = useRouter()
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const { customer, isLoggedIn, loading } = useCustomerAuth()


  const handleJoinClick = () => {
    if (isLoggedIn) {
      router.push("/profile")
    } else {
      setCheckoutOpen(true)
    }
  }

  return (
    <>
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 font-sans">
      
      {/* ── Floating Decorative Elements ────────────────────────── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        
        {/* Camera (Top Left) */}
        <div className="absolute top-[15%] left-[10%] animate-[bounce_6s_infinite] opacity-80">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 shadow-[0_0_30px_rgba(255,255,255,0.2)]">
            <Camera className="h-8 w-8 text-white" />
          </div>
        </div>

        {/* Sparkles (Top Center) */}
        <div className="absolute top-[10%] left-[30%] animate-pulse opacity-70">
          <Sparkles className="h-8 w-8 text-white" />
        </div>
        <div className="absolute top-[25%] left-[45%] animate-pulse opacity-50 delay-150">
          <Sparkles className="h-4 w-4 text-white" />
        </div>

        {/* Paper Plane (Top Right) */}
        <div className="absolute top-[20%] left-[45%] md:left-[55%] animate-[bounce_5s_infinite] opacity-70">
          <div className="flex h-14 w-14 -rotate-12 items-center justify-center rounded-full bg-white/20 backdrop-blur-md border border-white/30">
            <Send className="h-6 w-6 text-white" />
          </div>
        </div>

        {/* Heart Bubble (Middle Left) */}
        <div className="absolute bottom-[30%] left-[12%] animate-[bounce_7s_infinite] opacity-80">
          <div className="flex h-20 w-20 items-center justify-center rounded-[40%_60%_70%_30%/40%_50%_60%_50%] bg-white/20 backdrop-blur-md border border-white/30 rotate-12">
            <Heart className="h-10 w-10 fill-white text-white" />
          </div>
        </div>

        {/* Chat Bubble (Bottom Left) */}
        <div className="absolute bottom-[15%] left-[30%] animate-[bounce_8s_infinite] opacity-60">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-md border border-white/30">
            <MessageCircle className="h-8 w-8 text-white" />
          </div>
        </div>

        {/* Gold Coins */}
        <div className="absolute top-[40%] right-[25%] animate-[spin_8s_linear_infinite] opacity-90 hidden md:block">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-b from-yellow-300 to-yellow-500 shadow-[0_0_20px_rgba(250,204,21,0.5)] border-2 border-yellow-200">
            <Coins className="h-6 w-6 text-yellow-700" />
          </div>
        </div>
        <div className="absolute bottom-[20%] right-[45%] animate-[bounce_6s_infinite] opacity-80">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-yellow-300 to-yellow-500 shadow-[0_0_20px_rgba(250,204,21,0.5)] border-2 border-yellow-200">
            <Coins className="h-5 w-5 text-yellow-700" />
          </div>
        </div>
      </div>

      {/* ── Main Content ────────────────────────────────────────── */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 py-12 md:flex-row md:items-center">
        
        {/* Left Text Section */}
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-2xl font-extrabold tracking-tight text-white drop-shadow-lg md:text-5xl">
            Create <span className="text-white/70">•</span> Share <span className="text-white/70">•</span> Earn
          </h1>
          
          <div className="mt-8 flex flex-col items-center gap-2 md:items-start">
            <p className="text-xl font-medium text-white/90 drop-shadow md:text-2xl">
              Promote Our Products &amp;
            </p>
            <p className="text-3xl font-bold text-white drop-shadow-md md:text-4xl">
              Earn Commission
            </p>
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-4 md:justify-start">
            <div className="flex flex-col items-center rounded-2xl bg-white/10 px-6 py-4 backdrop-blur-md border border-white/20 shadow-xl">
              <span className="text-3xl font-black text-white">3x</span>
              <span className="text-sm font-medium text-white/80 uppercase">More Reach</span>
            </div>
            <div className="flex flex-col items-center rounded-2xl bg-white/10 px-6 py-4 backdrop-blur-md border border-white/20 shadow-xl">
              <span className="text-3xl font-black text-white">2x</span>
              <span className="text-sm font-medium text-white/80 uppercase">More Followers</span>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center gap-6 md:flex-row md:items-center">
            <button
              onClick={handleJoinClick}
              className="group flex items-center gap-2 rounded-full bg-white px-8 py-4 text-lg font-bold text-pink-600 shadow-[0_0_40px_rgba(255,255,255,0.4)] transition-all hover:scale-105 hover:bg-slate-50"
            >
              Join as a Creator
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex -space-x-3">
                <div className="h-10 w-10 rounded-full border-2 overflow-hidden border-white bg-slate-300" >
                    <Image src="/creators/1.png" width={40} height={40} alt="creator" />
                </div>
                <div className="h-10 w-10 rounded-full border-2 overflow-hidden border-white bg-slate-300" >
                    <Image src="/creators/2.webp" width={40} height={40} alt="creator" />
                </div>
                <div className="h-10 w-10 rounded-full border-2 overflow-hidden border-white bg-slate-300" >
                    <Image src="/creators/1.png" width={40} height={40} alt="creator" />
                </div>
               
                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-pink-200 text-xs font-bold text-pink-700">
                  +1k
                </div>
              </div>
              <p className="text-sm font-semibold text-white">
                1000 Creators Live
              </p>
            </div>
          </div>
        </div>

        {/* Right Image/Phone Mockup Section */}
        <div className="mt-16 flex flex-1 justify-center md:mt-0 md:justify-end">
          {/* Glassmorphic Phone Frame */}
          <div className="relative aspect-[9/16] w-full max-w-[320px] rounded-[3rem] border-[8px] border-white/20 bg-white/10 p-2 shadow-2xl backdrop-blur-sm">
            {/* Inner Screen */}
            <div className="relative h-full w-full overflow-hidden rounded-[2.5rem] bg-gradient-to-b from-slate-200 to-slate-300">
              {/* Placeholder for actual creator image */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
                <Image src="/creatorphone.png" alt="Creator Placeholder" width={100} height={100} className="w-full h-full" />
              
              </div>
              
              {/* If you have the image, replace the div above with: */}
              {/* <Image src="/creator-girl.png" alt="Creator" fill className="object-cover" /> */}
              
              {/* Floating 3D Heart inside phone */}
              <div className="absolute top-10 right-4 animate-bounce">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-pink-500 shadow-lg shadow-pink-500/50">
                  <Heart className="h-6 w-6 fill-white text-white" />
                </div>
              </div>
            </div>
            
            {/* Floating Coins outside phone frame */}
            <div className="absolute -right-8 top-1/4 animate-[bounce_4s_infinite]">
               <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-b from-yellow-300 to-yellow-600 shadow-[0_10px_20px_rgba(0,0,0,0.2)] border-4 border-yellow-200">
                <Coins className="h-8 w-8 text-yellow-800" />
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
       <QuickCheckoutModal
      isOpen={checkoutOpen}
      redirect="profile"
      onClose={() => setCheckoutOpen(false)}
    />
    </>
  )
}