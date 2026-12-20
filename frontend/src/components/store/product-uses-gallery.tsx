import { Card, CardContent } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import Image from "next/image"

export default function ProductUsesGallery({ images = [], name = ""}){
  const BackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || ""
    return (
        <>
         <Carousel
      opts={{
        align: "start",
      }}
      className="w-full py-16"
    >
      <CarouselContent>

          {
            images.map((src, i) => (
              <CarouselItem key={i} className="basis-1/2 lg:basis-1/4 ">
            <Image src={`${BackendUrl}${src}`} alt={name} width={300} height={300} className="w-full h-auto rounded-lg shadow-lg border-2 border-gray-200" />
            </CarouselItem>
            ))
          }
       
         
       
    
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>

        </>
    )
}