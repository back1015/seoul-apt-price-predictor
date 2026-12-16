import { Moon, Sun } from "lucide-react";

import type { Theme } from "./types";

export interface ThemeToggleProps {
    theme?: Theme;
    onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
    const label =
        theme === "dark"
            ? "밝은 모드로 전환"
            : theme === "light"
              ? "어두운 모드로 전환"
              : "화면 밝기 모드 전환";

    return (
        <button
            type="button"
            onClick={onToggle}
            aria-label={label}
            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-input bg-card text-foreground transition-colors hover:border-primary hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
        >
            <Moon className="block size-[18px] dark:hidden" aria-hidden="true" />
            <Sun className="hidden size-[18px] dark:block" aria-hidden="true" />
        </button>
    );
}
