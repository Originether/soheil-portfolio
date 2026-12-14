import { cn } from "@/lib/utils";
import { RevealLine } from "./Reveal";

type Props = {
  eyebrow?: string;
  title: string;
  as?: "h1" | "h2" | "h3";
  size?: "lg" | "md" | "sm";
  className?: string;
  id?: string;
};

export function SectionTitle({ eyebrow, title, as: Tag = "h2", size = "md", className, id }: Props) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {eyebrow && <p className="text-eyebrow text-fg-subtle">{eyebrow}</p>}
      <Tag
        id={id}
        className={cn(size === "lg" ? "text-display-lg" : size === "md" ? "text-display-md" : "text-display-sm")}
      >
        <RevealLine>{title}</RevealLine>
      </Tag>
    </div>
  );
}
