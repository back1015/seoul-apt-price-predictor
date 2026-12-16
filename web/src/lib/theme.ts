import type { Theme } from "@/components/price-calculator";

const key = "theme";
const query = "(prefers-color-scheme: dark)";
let unsaved: Theme | undefined;

export function resolveTheme(saved: unknown, prefersDark: boolean): Theme {
    if (saved === "light" || saved === "dark") return saved;
    return prefersDark ? "dark" : "light";
}

export function getTheme(): Theme {
    return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function getServerTheme() {
    return undefined;
}

function applyTheme(theme: Theme) {
    document.documentElement.classList.toggle("dark", theme === "dark");
}

export function toggleTheme() {
    const next = getTheme() === "dark" ? "light" : "dark";
    try {
        localStorage.setItem(key, next);
        unsaved = undefined;
    } catch {
        unsaved = next;
    }
    applyTheme(next);
    window.dispatchEvent(new Event("themechange"));
}

export function subscribeTheme(notify: () => void) {
    const media = window.matchMedia(query);

    function sync() {
        let saved;
        try {
            saved = localStorage.getItem(key);
        } catch {
            // 저장소를 읽지 못해도 이 탭에서 선택한 테마는 유지합니다.
        }
        applyTheme(unsaved ?? resolveTheme(saved, media.matches));
        notify();
    }

    function onStorage(event: StorageEvent) {
        if (event.key !== null && event.key !== key) return;
        try {
            if (event.storageArea !== localStorage) return;
        } catch {
            return;
        }
        unsaved = undefined;
        sync();
    }

    media.addEventListener("change", sync);
    window.addEventListener("storage", onStorage);
    window.addEventListener("themechange", notify);
    sync();
    return () => {
        media.removeEventListener("change", sync);
        window.removeEventListener("storage", onStorage);
        window.removeEventListener("themechange", notify);
    };
}
