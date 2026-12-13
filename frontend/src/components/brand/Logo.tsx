import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        className="relative flex h-8 w-8 items-center justify-center rounded-full border border-primary/60"
        aria-hidden="true"
      >
        <div className="absolute h-3 w-full -rotate-12 rounded-[100%] border border-primary/60" />
        <div className="h-3 w-3 rounded-full bg-primary/70" />
      </div>
      <span className="font-heading text-lg font-bold tracking-tight text-foreground">
        Pizza Planet
      </span>
    </div>
  );
}
