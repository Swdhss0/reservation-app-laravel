import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn("h-9 w-full rounded-md border bg-transparent px-3 text-sm focus-visible:outline-2", className)} {...props} />;
}
