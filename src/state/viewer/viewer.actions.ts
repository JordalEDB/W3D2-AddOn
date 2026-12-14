import type { AppReady } from "@utils/tredespace-client";
import { getTredespaceClient } from "@utils/viewer";
import { themeActions } from "../theme/theme.actions";
import { viewerState } from "./viewer.state";

const READY_TIMEOUT_MS = 15_000;

function connected(info: AppReady): void {
    viewerState.set({ status: "connected", version: info.version, api: info.api });
}

/** Ask the viewer for its current theme (a fresh viewer, or a reload, may
 *  have changed it while no event reached us). */
async function syncTheme(): Promise<void> {
    const client = getTredespaceClient();
    const res = await client?.uiTheme();
    if (res?.data) {
        themeActions.set(res.data.theme);
    }
}

export const viewerActions = {
    /** Connect once at boot: wait for app.ready, follow the viewer's theme,
     *  and track reloads. */
    connect(): void {
        const client = getTredespaceClient();
        if (!client) {
            viewerState.set({ status: "standalone" });
            return;
        }

        // every theme switch in Web3D — Settings, hotkey, uiTheme, another tab
        client.onThemeChanged((e) => themeActions.set(e.theme));

        client.onAppBye(() => viewerState.set({ status: "reloading" }));
        // every app.ready: the first boot and each one after a reload
        client.onAppReady((info) => {
            connected(info);
            void syncTheme();
        });

        // only to notice a viewer that never answers
        client.ready({ timeoutMs: READY_TIMEOUT_MS }).catch(() => viewerState.set({ status: "no-answer" }));
    },
};
