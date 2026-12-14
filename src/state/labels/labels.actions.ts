import { toast } from "@tredespace/ui/widgets";
import { getTredespaceClient } from "@utils/viewer";
import { viewerState } from "../viewer/viewer.state";
import { type LabelLogEntry, labelsState } from "./labels.state";

const LOG_MAX = 100;
let nextId = 1;

function log(entry: Omit<LabelLogEntry, "id" | "time">): void {
    const time = new Date().toLocaleTimeString("en-GB");
    labelsState.set((s) => ({ log: [{ id: nextId++, time, ...entry }, ...s.log].slice(0, LOG_MAX) }));
}

export const labelsActions = {
    setFullname(fullname: string): void {
        labelsState.set({ fullname });
    },

    /** Add a label anchored to the item in the Fullname field; the label
     *  shows the item's own name. */
    async add(): Promise<void> {
        const client = getTredespaceClient();
        const { fullname: raw, busy } = labelsState.get();
        const fullname = raw.trim();
        if (!client || !fullname || busy || viewerState.get().status !== "connected") {
            return;
        }

        labelsState.set({ busy: true });
        try {
            const res = await client.labelsAdd([{ fullname }]);
            if (res.error) {
                log({ fullname, result: "error", message: res.error.msg });
                toast.error(res.error.msg, { title: "Add label" });
            } else if (res.data?.missed.length) {
                log({ fullname, result: "not-found" });
                toast.warning(`${fullname} was not found in the loaded models.`);
            } else {
                log({ fullname, result: "added" });
            }
        } finally {
            labelsState.set({ busy: false });
        }
    },

    clearLog(): void {
        labelsState.set({ log: [] });
    },
};
