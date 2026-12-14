import { toast } from "@tredespace/ui/widgets";
import { parseTags } from "@utils/tags";
import { getTredespaceClient } from "@utils/viewer";
import { viewerState } from "../viewer/viewer.state";
import { type LabelLogEntry, labelsState } from "./labels.state";

const LOG_MAX = 500;
let nextId = 1;

type NewEntry = Omit<LabelLogEntry, "id" | "time">;

/** Add a batch of entries to the log, in the order given, newest batch on top. */
function log(entries: NewEntry[]): void {
    const time = new Date().toLocaleTimeString("en-GB");
    const rows = entries.map((e) => ({ id: nextId++, time, ...e }));
    labelsState.set((s) => ({ log: [...rows, ...s.log].slice(0, LOG_MAX) }));
}

export const labelsActions = {
    setTagsText(tagsText: string): void {
        labelsState.set({ tagsText });
    },

    /** Add one label per tag in the Tags field, in ONE viewer call. Each
     *  label is anchored to its item and shows the item's own name. */
    async add(): Promise<void> {
        const client = getTredespaceClient();
        const { tagsText, busy } = labelsState.get();
        const tags = parseTags(tagsText);
        if (!client || !tags.length || busy || viewerState.get().status !== "connected") {
            return;
        }

        labelsState.set({ busy: true });
        try {
            const res = await client.labelsAdd(tags.map((fullname) => ({ fullname })));
            if (res.error) {
                const message = res.error.msg;
                log(tags.map((fullname) => ({ fullname, result: "error", message })));
                toast.error(message, { title: "Add labels" });
                return;
            }
            const missed = new Set((res.data?.missed ?? []).map((m) => m.toLowerCase()));
            log(tags.map((fullname) => ({ fullname, result: missed.has(fullname.toLowerCase()) ? "not-found" : "added" })));
            const added = tags.length - missed.size;
            if (missed.size) {
                toast.warning(`${added} added, ${missed.size} not found in the loaded models.`, { title: "Add labels" });
            } else {
                toast.success(`${added} label${added === 1 ? "" : "s"} added.`);
            }
        } finally {
            labelsState.set({ busy: false });
        }
    },

    clearTags(): void {
        labelsState.set({ tagsText: "" });
    },

    clearLog(): void {
        labelsState.set({ log: [] });
    },
};
