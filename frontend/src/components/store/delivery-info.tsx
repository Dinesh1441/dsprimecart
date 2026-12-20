import { Truck, RotateCcw, ShieldCheck } from "lucide-react"

const items = [
  {
    icon: Truck,
    title: "Free delivery",
    desc: "On orders over $50",
  },
  {
    icon: RotateCcw,
    title: "30-day returns",
    desc: "Unused items, original packaging",
  },
  {
    icon: ShieldCheck,
    title: "Secure checkout",
    desc: "Encrypted payment",
  },
]

export function DeliveryInfo() {
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {items.map(({ icon: Icon, title, desc }) => (
        <li
          key={title}
          className="flex items-start gap-2 rounded-lg border bg-slate-50/50 p-3"
        >
          <Icon className="h-5 w-5 text-slate-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium leading-tight">{title}</p>
            <p className="text-xs text-muted-foreground">{desc}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}