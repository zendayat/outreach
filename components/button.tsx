import * as React from "react";
import { cn } from "../utils/cn";

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<"button"> & {
  variant?: "default" | "outline";
  size?: "default" | "icon";
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors",
        "focus-visible:outline-none focus-visible:ring-2",
        "disabled:pointer-events-none disabled:opacity-50",
        variant === "outline" &&
          "border border-border bg-background hover:bg-accent",
        size === "icon" ? "h-10 w-10" : "h-10 px-4 py-2",
        className,
      )}
      {...props}
    />
  );
}

export { Button };
