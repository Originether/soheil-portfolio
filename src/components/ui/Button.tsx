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

function Arrow() {
  return (
    <span aria-hidden className="relative inline-block size-4 overflow-hidden">
      <svg viewBox="0 0 16 16" className="absolute inset-0 size-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-full">
        <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <svg viewBox="0 0 16 16" className="absolute inset-0 size-4 -translate-x-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0">
        <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </span>
  );
}

type LinkButtonProps = ComponentProps<typeof TLink> & { variant?: Variant; arrow?: boolean };

export function LinkButton({ variant = "solid", arrow = true, className, children, ...rest }: LinkButtonProps) {
  return (
    <TLink className={cn(base, variants[variant], className)} {...rest}>
      <span>{children}</span>
      {arrow && <Arrow />}
    </TLink>
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; arrow?: boolean };

export function Button({ variant = "solid", arrow = false, className, children, ...rest }: ButtonProps) {
  return (
    <button className={cn(base, variants[variant], className)} {...rest}>
      <span className="inline-flex items-center gap-3">{children}</span>
      {arrow && <Arrow />}
    </button>
  );
}

type AnchorButtonProps = ComponentProps<"a"> & { variant?: Variant; arrow?: boolean };

export function AnchorButton({ variant = "outline", arrow = true, className, children, ...rest }: AnchorButtonProps) {
  return (
    <a className={cn(base, variants[variant], className)} {...rest}>
      <span>{children}</span>
      {arrow && <Arrow />}
    </a>
  );
}
