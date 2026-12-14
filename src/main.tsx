import { hotkeysActions } from "@tredespace/ui/hotkeys";
import { initTooltips, Toaster } from "@tredespace/ui/widgets";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { BINDINGS } from "./hotkeys/bindings";
import { initTheme } from "./state/theme/theme.actions";
import { viewerActions } from "./state/viewer/viewer.actions";
import "./index.css";

initTheme();                                         // cached viewer theme, before the first paint
initTooltips();
hotkeysActions.setStorageKey("w3d2-addon:hotkeys");  // before register()
hotkeysActions.register(BINDINGS);
viewerActions.connect();                             // app.ready + theme sync + theme.changed

const root = document.getElementById("root");
if (root) {
    createRoot(root).render(
        <>
            <App />
            <Toaster />
        </>,
    );
}
