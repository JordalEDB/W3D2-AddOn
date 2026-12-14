import type { HotkeyDef } from "@tredespace/ui/hotkeys";
import { labelsActions } from "../state/labels/labels.actions";

/** The ONE place the add-on's shortcuts are defined. */
export const BINDINGS: HotkeyDef[] = [
    {
        id: "labels.add",
        category: "Labels",
        label: "Add labels",
        description: "Add a label in Web3D for every tag in the Tags field.",
        defaultKeys: "CTRL+ENTER",
        allowInInput: true,
        run: () => void labelsActions.add(),
    },
];
