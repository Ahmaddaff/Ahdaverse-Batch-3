import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arcade-cyan/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF8] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          /* PRIMARY CTA — solid ink pill, clean editorial focal point */
          "bg-arcade-purple text-[#FAFAF8] shadow-neon-purple hover:bg-[#333632] hover:shadow-[0_10px_28px_-14px_rgba(26,27,25,0.35)] active:bg-[#121311]",
        outline:
          /* SECONDARY CTA — transparent fill, thin ink hairline */
          "border border-arcade-purple/30 bg-transparent text-[#1A1B19] shadow-none transition-all hover:border-arcade-cyan hover:bg-arcade-cyan/5 hover:text-cyan-600 hover:shadow-neon-cyan",
        ghost:
          "transition-colors hover:bg-arcade-purple/5 hover:text-cyan-600",
        link: "text-cyan-600 underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-6 py-2",
        sm: "h-9 rounded-lg px-3",
        lg: "h-12 rounded-xl px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
