import { TredespaceClient } from "@utils/tredespace-client";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

/**
 * Origins of the web-3d viewers this add-on may talk to. The add-on only
 * posts to, and only trusts replies from, one of these. The first entry is
 * the production viewer and the fallback when the referrer says nothing.
 */
export const VIEWER_ORIGINS = [
    "https://web-3d-tds.tapps.aibel.net",
    "http://localhost:2080", // web-3d-tds in local dev
];

// -----------------------------------------------------------------------------
// Helper functions
// -----------------------------------------------------------------------------

let sharedClient: TredespaceClient | null = null;

/**
 * The viewer window and its origin, or null when the page was not opened
 * from the viewer (opened directly in a browser tab).
 *
 * `window.opener` is the viewer when it opened the add-on in its own tab;
 * `window.parent` is the viewer when the add-on runs as a panel / dialog.
 */
export function findViewer(): { target: Window; origin: string } | null {
    const opener = window.opener as Window | null;
    const target =
        opener && !opener.closed ? opener :
        window.parent !== window ? window.parent :
        null;
    if (!target) {
        return null;
    }

    let origin = "";
    try {
        origin = new URL(document.referrer).origin;
    } catch {
        // no referrer (or stripped by policy) - fall back to production
    }
    if (!VIEWER_ORIGINS.includes(origin)) {
        origin = VIEWER_ORIGINS[0];
    }
    return { target, origin };
}

/**
 * Returns the app's shared viewer client, created on first call, or null
 * when the add-on is not running inside / opened from the viewer. One client
 * is shared so message listeners are not added on every call.
 */
export function getTredespaceClient(): TredespaceClient | null {
    if (sharedClient) {
        return sharedClient;
    }
    const viewer = findViewer();
    if (!viewer) {
        return null;
    }
    sharedClient = new TredespaceClient(viewer.target, { targetOrigin: viewer.origin });
    return sharedClient;
}
