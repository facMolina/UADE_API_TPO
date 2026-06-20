import { Skeleton } from "@/components/ui/skeleton"

export function MatchCardSkeleton() {
  return (
    <div className="bg-[#18181b] border border-[#27272a] flex flex-col gap-5 p-6 rounded-[16px] h-[216px]">
      {/* Date + Time */}
      <div className="flex justify-between items-center border-b border-[#27272a]/50 pb-3">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-5 w-12 rounded-md" />
      </div>
      
      {/* Teams and Score */}
      <div className="flex justify-between items-center pt-2">
        {/* Local Team */}
        <div className="flex flex-col items-center gap-2">
          <Skeleton className="size-16 rounded-[12px]" />
          <Skeleton className="h-3 w-16" />
        </div>
        
        {/* VS / Score */}
        <Skeleton className="size-10 rounded-full" />
        
        {/* Visitor Team */}
        <div className="flex flex-col items-center gap-2">
          <Skeleton className="size-16 rounded-[12px]" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
      
      {/* Venue */}
      <div className="flex justify-center pt-2 mt-1">
        <Skeleton className="h-6 w-32 rounded-full" />
      </div>
    </div>
  )
}
