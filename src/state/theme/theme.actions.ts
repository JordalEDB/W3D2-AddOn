import { THEME_STORAGE_KEY, type Theme, themeState } from "./theme.state";

/** The add-on has no theme switch of its own: it follows the viewer. */
function apply(theme: Theme): void {
    if (theme === "dark") {
        delete document.documentElement.dataset.theme;
        return;
    }
    document.documentElement.dataset.theme = theme;
}

/** Stamp the cached theme on <html>. Call before the first render. */
export function initTheme(): void {
    apply(themeState.get().theme);
}

export const themeActions = {
    /** Set from the viewer: the answer to `uiTheme()` and every `theme.changed`. */
    set(theme: Theme): void {
        themeState.set({ theme });
        apply(theme);
        try {
            localStorage.setItem(THEME_STORAGE_KEY, theme);
        } catch {
            // not cached; the theme still holds for this page
        }
    },
};
