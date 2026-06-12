import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-[4px] text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f66018] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-[#f66018] text-[#4f1700] font-semibold hover:bg-[#e55515] px-6 py-[13px]',
        outline: 'border border-[#27272a] text-[#fafafa] hover:bg-[#27272a]/50 px-[25px] py-[13px]',
      },
    },
    defaultVariants: {
      variant: 'primary',
    },
  }
)

export function Button({ className, variant, children, ...props }) {
  return (
    <button className={cn(buttonVariants({ variant }), className)} {...props}>
      {children}
    </button>
  )
}
