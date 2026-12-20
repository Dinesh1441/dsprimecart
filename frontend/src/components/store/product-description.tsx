"use client"

export default function ProductDescription({ description }: { description: string }) {
  return (
    <div
  className="text-muted-foreground text-sm leading-relaxed line-clamp-5 min-h-[100px]" 
  dangerouslySetInnerHTML={{ __html: description }}
/>

  )
}