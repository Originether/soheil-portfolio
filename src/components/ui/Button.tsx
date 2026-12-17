import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { TLink } from "@/components/layout/PageTransition";

type Variant = "solid" | "outline" | "ghost" | "onColor";

const base =
  "group relative inline-flex min-h-12 items-center justify-center gap-3 overflow-hidden rounded-full px-6 text-sm font-medium tracking-tight transition-[background-color,color,border-color,transform] duration-300 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  solid: "bg-fg text-bg hover:bg-fg/85",
  outline: "border border-line-strong text-fg hover:border-fg hover:bg-fg hover:text-bg",
  ghost: "text-fg hover:bg-fg/8",
  onColor: "bg-stage-ink text-[#121212] hover:bg-white",
};

type LinkButtonProps = ComponentProps<typeof TLink> & { variant?: Variant };

export function LinkButton({ variant = "solid", className, children, ...rest }: LinkButtonProps) {
  return (
    <TLink className={cn(base, variants[variant], className)} {...rest}>
      <span>{children}</span>
    </TLink>
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant };

export function Button({ variant = "solid", className, children, ...rest }: ButtonProps) {
  return (
    <button className={cn(base, variants[variant], className)} {...rest}>
      <span className="inline-flex items-center gap-3">{children}</span>
    </button>
  );
}

type AnchorButtonProps = ComponentProps<"a"> & { variant?: Variant };

export function AnchorButton({ variant = "outline", className, children, ...rest }: AnchorButtonProps) {
  return (
    <a className={cn(base, variants[variant], className)} {...rest}>
      <span>{children}</span>
    </a>
  );
}
