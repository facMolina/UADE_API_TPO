import { Skeleton } from "@/components/ui/skeleton"

export function MatchCardSkeleton() {
  return (
    <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 flex flex-col h-[200px] justify-between">
      <div className="flex justify-between items-center">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-12" />
      </div>
      
      <div className="flex justify-between items-center my-4">
        {/* Local Team */}
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-full" />
          <Skeleton className="h-5 w-20 hidden sm:block" />
        </div>
        
        {/* Score / VS */}
        <Skeleton className="h-8 w-16" />
        
        {/* Visitor Team */}
        <div className="flex items-center gap-3 flex-row-reverse">
          <Skeleton className="h-10 w-10 rounded-full" />
          <Skeleton className="h-5 w-20 hidden sm:block" />
        </div>
      </div>
      
      <div className="flex justify-center mt-2 pt-4 border-t border-[#27272a]/50">
        <Skeleton className="h-3 w-32" />
      </div>
    </div>
  )
}
