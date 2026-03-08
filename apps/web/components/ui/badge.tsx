import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-sky-500 text-white hover:bg-sky-600",
        secondary: "border-transparent bg-slate-800 text-slate-100 hover:bg-slate-700",
        destructive: "border-transparent bg-red-600 text-white hover:bg-red-700",
        outline: "text-slate-100 border-slate-700",
        success: "border-transparent bg-emerald-600/20 text-emerald-400 border border-emerald-600/30",
        warning: "border-transparent bg-amber-500/20 text-amber-400 border border-amber-500/30",
        danger: "border-transparent bg-red-600/20 text-red-400 border border-red-600/30",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
