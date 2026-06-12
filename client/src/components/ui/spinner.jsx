import { cn } from "@/lib/utils"

export function Spinner({ className, ...props }) {
  return (
    <div className={cn("flex justify-center items-center py-8", className)} {...props}>
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#ffb599]"></div>
    </div>
  )
}
