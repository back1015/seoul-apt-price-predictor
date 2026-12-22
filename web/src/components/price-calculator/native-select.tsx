import * as React from "react";
import { ChevronDownIcon } from "lucide-react";

import { cn } from "cn";

export type NativeSelectProps = React.ComponentProps<"select">;

export function NativeSelect({ className, children, ...props }: NativeSelectProps) {
    return (
        <div className="relative">
            <select
                className={cn(
                    "peer block h-12 min-h-12 w-full appearance-none rounded-md border border-input bg-transparent py-2 pr-9 pl-3.5 text-base font-medium whitespace-nowrap shadow-none transition-[color,box-shadow] outline-none",
                    "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
                    "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    "dark:bg-input/30 dark:hover:bg-input/50",
                    className,
                )}
                {...props}
            >
                {children}
            </select>
            <ChevronDownIcon
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-[15px] size-4 -translate-y-1/2 text-muted-foreground opacity-50 peer-disabled:opacity-25"
            />
        </div>
    );
}
