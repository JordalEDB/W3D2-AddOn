import { createStore } from "@tredespace/ui/lib";

export type ViewerStatus =
    | "connecting" // waiting for app.ready
    | "connected"
    | "reloading"  // app.bye — the viewer is reloading
    | "standalone" // page not opened from Web3D
    | "no-answer"; // no app.ready in time (origin not allowed?)

export type ViewerState = Readonly<{
    status: ViewerStatus;
    version: string | null;
    api: number | null;
}>;

export const viewerState = createStore<ViewerState>({ status: "connecting", version: null, api: null });
