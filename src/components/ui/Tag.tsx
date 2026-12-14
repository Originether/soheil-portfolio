import { cn } from "@/lib/utils";

export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex min-h-8 items-center rounded-full border border-current/25 px-3 text-xs font-medium tracking-tight",
        className,
      )}
    >
      {children}
    </span>
  );
}
