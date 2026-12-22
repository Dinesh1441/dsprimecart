import type { Review } from "@/types"

/**
 * Placeholder reviews for development / demo data.
 * productId values assume this mapping, so change them to match your products:
 *  1  Manual Food Chopper (grey/red)       8  Masala / Spice Box (7 compartments)
 *  2  Manual Food Chopper (teal)           9  Ceramic Soap Dispenser
 *  3  Oil Sprayer & Pourer Bottle         10  Soap Dispenser + Sponge Holder
 *  4  Vacuum Flask (4 colours)            11  Glass / Shower Wiper (2 pcs)
 *  5  Rechargeable Electric Lighter       12  Vegetable Slicer & Grater Set
 *  6  Clothes Hangers (set)               13  Vegetable Cutter + Peeler
 *  7  Adhesive Wall Hooks (set)
 */
export const reviews: Review[] = [
  {
    id: "r1",
    productId: "1",
    author: "Aarav Mehta",
    rating: 5,
    title: "Onions in 5 seconds, no tears",
    body: "A few pulls on the cord and the onions, tomatoes and chillies are chopped fine. Saves me a lot of time when I make masala in the morning. Washes easily too.",
    createdAt: "2026-11-18T10:00:00Z",
    verified: true,
  },
  {
    id: "r2",
    productId: "1",
    author: "Sneha Kulkarni",
    rating: 4,
    title: "Good, but don't overfill it",
    body: "Works well for onion, garlic and coriander. If you stuff it too full the blades get stuck, so chop in two batches. The red button lock is handy and the blades are sharp.",
    createdAt: "2026-11-24T10:00:00Z",
    verified: true,
  },
  {
    id: "r3",
    productId: "2",
    author: "Ritu Agarwal",
    rating: 5,
    title: "Lovely teal colour, very sturdy",
    body: "The teal looks great on my kitchen counter. The pull cord is smooth and the container is clear, so I can see how fine the chop is. It also includes a spare blade and a whisk attachment.",
    createdAt: "2026-12-02T10:00:00Z",
    verified: true,
  },
  {
    id: "r4",
    productId: "3",
    author: "Karthik Subramanian",
    rating: 5,
    title: "Two-in-one oil bottle, very useful",
    body: "The spray mode is perfect for air fryer and dosa tawa, and I use a lot less oil. The pour mode is clean with no dripping. The glass body feels solid.",
    createdAt: "2026-11-21T10:00:00Z",
    verified: true,
  },
  {
    id: "r5",
    productId: "3",
    author: "Meenal Joshi",
    rating: 4,
    title: "Great for salads and air frying",
    body: "The mist is even. Thick oils like coconut oil can clog the nozzle in winter, so use it with thinner oils. Otherwise it looks good and works well.",
    createdAt: "2026-12-05T10:00:00Z",
  },
  {
    id: "r6",
    productId: "4",
    author: "Pooja Verma",
    rating: 5,
    title: "Keeps tea hot for hours",
    body: "I fill it at 6 am and the tea is still hot in the afternoon. The pastel pink looks cute and the silicone loop makes it easy to carry. No leaks in my bag.",
    createdAt: "2026-11-27T10:00:00Z",
    verified: true,
  },
  {
    id: "r7",
    productId: "4",
    author: "Imran Sheikh",
    rating: 4,
    title: "Good size for office",
    body: "Compact and light, and it fits in my bag's side pocket. Cold water stays cold all day. It's slightly narrow, so a bottle brush is useful for cleaning.",
    createdAt: "2026-12-08T10:00:00Z",
    verified: true,
  },
  {
    id: "r8",
    productId: "5",
    author: "Harish Reddy",
    rating: 5,
    title: "No more matchsticks",
    body: "Charges with USB Type-C and lights the gas stove at the first click. The flexible neck helps reach the back burners. Charge indicator lights are a nice touch.",
    createdAt: "2026-11-30T10:00:00Z",
    verified: true,
  },
  {
    id: "r9",
    productId: "5",
    author: "Lakshmi Iyer",
    rating: 3,
    title: "Works, but use carefully",
    body: "It lights the burner fine, but I had to hold the button slightly longer than expected. Charge it fully before the first use. Keep it away from children.",
    createdAt: "2026-12-10T10:00:00Z",
  },
  // {
  //   id: "r10",
  //   productId: "6",
  //   author: "Nisha Bansal",
  //   rating: 4,
  //   title: "Strong, non-slip hangers",
  //   body: "These hold my heavy jackets and kurtas without bending. The coating keeps clothes from slipping. The set is good value and saves a lot of cupboard space.",
  //   createdAt: "2026-11-19T10:00:00Z",
  //   verified: true,
  // },
  // {
  //   id: "r11",
  //   productId: "7",
  //   author: "Vikram Chauhan",
  //   rating: 4,
  //   title: "Sticks well, no drilling",
  //   body: "Clean the wall first and wait a few hours before hanging anything. Mine hold towels and keys without a problem. They didn't stay on my rough, painted wall, so they suit smooth tiles best.",
  //   createdAt: "2026-12-01T10:00:00Z",
  //   verified: true,
  // },
  // {
  //   id: "r12",
  //   productId: "8",
  //   author: "Anita Deshmukh",
  //   rating: 5,
  //   title: "Perfect masala dabba",
  //   body: "Seven compartments plus a small centre cup and spoon, so everything is within reach while cooking. The lid fits tightly and the rattan design looks great. Big upgrade from my old steel one.",
  //   createdAt: "2026-11-22T10:00:00Z",
  //   verified: true,
  // },
  // {
  //   id: "r13",
  //   productId: "8",
  //   author: "Rohit Malhotra",
  //   rating: 4,
  //   title: "Good capacity, nice look",
  //   body: "It holds all my daily spices easily. Sturdy plastic and the brown colour looks premium. I'd like silicone sealing for extra freshness, but it is fine for daily use.",
  //   createdAt: "2026-12-07T10:00:00Z",
  // },
  // {
  //   id: "r14",
  //   productId: "9",
  //   author: "Divya Menon",
  //   rating: 5,
  //   title: "Elegant for the bathroom",
  //   body: "The textured white ceramic looks very classy next to the wash basin. The pump is smooth and doesn't leak. It holds a decent amount of handwash.",
  //   createdAt: "2026-11-25T10:00:00Z",
  //   verified: true,
  // },
  // {
  //   id: "r15",
  //   productId: "10",
  //   author: "Sunita Rao",
  //   rating: 5,
  //   title: "Great for the kitchen sink",
  //   body: "Just press the pump for dish soap and the sponge stays dry on the top tray. My sink area is much tidier now. Refilling is easy through the top.",
  //   createdAt: "2026-12-03T10:00:00Z",
  //   verified: true,
  // },
  // {
  //   id: "r16",
  //   productId: "10",
  //   author: "Gaurav Singh",
  //   rating: 4,
  //   title: "Handy, a bit compact",
  //   body: "Neat design and the pump works well. The soap tank is smaller than I expected, so I refill it every week or so. The sponge it came with is good.",
  //   createdAt: "2026-12-09T10:00:00Z",
  // },
  // {
  //   id: "r17",
  //   productId: "11",
  //   author: "Farhan Qureshi",
  //   rating: 4,
  //   title: "Streak-free glass and tiles",
  //   body: "The rubber edge clears water from the bathroom mirror and shower glass in one pass. The handle is comfortable and the set of two is nice. Hang it to dry after use.",
  //   createdAt: "2026-11-28T10:00:00Z",
  //   verified: true,
  // },
  // {
  //   id: "r18",
  //   productId: "12",
  //   author: "Shalini Gupta",
  //   rating: 5,
  //   title: "One slicer, so many cuts",
  //   body: "Chips, grating, julienne and thin slices are all possible with the changeable blades. It makes salad prep for the whole family quick. Be careful with your fingers and use the holder.",
  //   createdAt: "2026-11-20T10:00:00Z",
  //   verified: true,
  // },
  // {
  //   id: "r19",
  //   productId: "12",
  //   author: "Deepak Pillai",
  //   rating: 4,
  //   title: "Very handy, store the blades safely",
  //   body: "Sharp blades and a stable base. Swapping the plates takes a few seconds. Washing takes some care, but it saves a lot of chopping time.",
  //   createdAt: "2026-12-06T10:00:00Z",
  // },
  // {
  //   id: "r20",
  //   productId: "13",
  //   author: "Kavita Sharma",
  //   rating: 5,
  //   title: "Cutter and peeler in one",
  //   body: "The slicer side cuts cucumber and tomato into even slices and the peeler on the end takes off the skin cleanly. Very cheap and very useful. The pink looks cute.",
  //   createdAt: "2026-12-11T10:00:00Z",
  //   verified: true,
  // },
]

// ── Helpers ───────────────────────────────────────────────────
export function getAverageRating(items: Review[]): number {
  if (items.length === 0) return 0
  const sum = items.reduce((acc, r) => acc + r.rating, 0)
  return Math.round((sum / items.length) * 10) / 10
}

export function getRatingDistribution(items: Review[]): Record<1 | 2 | 3 | 4 | 5, number> {
  const dist: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  for (const r of items) {
    const bucket = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5
    dist[bucket]++
  }
  return dist
}

export function getReviewsByProduct(productId: string): Review[] {
  return reviews.filter((r) => r.productId === productId)
}