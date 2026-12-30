import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface EventFlowLogoProps {
  className?: string;
}

export function EventFlowLogo({ className }: EventFlowLogoProps) {
  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="bg-primary text-primary-foreground flex h-9 w-9 items-center justify-center rounded-xl shadow-xs">
        <Sparkles className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="text-foreground text-lg font-semibold tracking-tight">
        Event<span className="text-primary">Flow</span>
      </span>
    </div>
  );
}
