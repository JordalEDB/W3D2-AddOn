import { createStore } from "@tredespace/ui/lib";

export type Theme = "dark" | "light";

/** Last theme the viewer reported — painted on the next load before the
 *  viewer has answered, so the page does not flash the wrong palette. */
export const THEME_STORAGE_KEY = "w3d2-addon:theme";

function readInitial(): Theme {
    try {
        const saved = localStorage.getItem(THEME_STORAGE_KEY);
        if (saved === "light" || saved === "dark") {
            return saved;
        }
    } catch {
        // storage blocked (partitioned / sandboxed iframe): fall back to Web3D's default
    }
    return "dark";
}

export const themeState = createStore<{ theme: Theme }>({ theme: readInitial() });
