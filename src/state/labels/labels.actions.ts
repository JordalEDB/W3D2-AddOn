import { toast } from "@tredespace/ui/widgets";
import { encodeNameList } from "@utils/tredespace-client";
import { parseTags, withSlash } from "@utils/tags";
import { getTredespaceClient } from "@utils/viewer";
import { viewerState } from "../viewer/viewer.state";
import { type LabelLogEntry, type LabelMode, labelsState } from "./labels.state";

const LOG_MAX = 500;
let nextId = 1;

type NewEntry = Omit<LabelLogEntry, "id" | "time">;

/** Add a batch of entries to the log, in the order given, newest batch on top. */
function log(entries: NewEntry[]): void {
    const time = new Date().toLocaleTimeString("en-GB");
    const rows = entries.map((e) => ({ id: nextId++, time, ...e }));
    labelsState.set((s) => ({ log: [...rows, ...s.log].slice(0, LOG_MAX) }));
}

function plural(n: number, word: string): string {
    return `${n} ${word}${n === 1 ? "" : "s"}`;
}

function canRun(): boolean {
    return !labelsState.get().busy && viewerState.get().status === "connected";
}

export const labelsActions = {
    setTagsText(tagsText: string): void {
        labelsState.set({ tagsText });
    },
    setMode(mode: LabelMode): void {
        labelsState.set({ mode });
    },
    setViewpoints(viewpoints: boolean): void {
        labelsState.set({ viewpoints });
    },
    setResetColor(resetColor: boolean): void {
        labelsState.set({ resetColor });
    },

    /**
     * One label per tag in the Tags field, anchored to its item and showing
     * the item's own name. Each tag is tried as `/TAG` first (Web3D fullnames
     * start with "/"); a pasted tag without "/" that does not match that way
     * is tried once more exactly as pasted. `replace` mode removes the labels
     * already in Web3D first. With `viewpoints` on, every labelled tag also
     * gets its own viewpoint.
     */
    async add(): Promise<void> {
        const client = getTredespaceClient();
        const { tagsText, mode, viewpoints, resetColor } = labelsState.get();
        // alphabetical, so the new viewpoints are appended in that order
        const tags = parseTags(tagsText).sort((a, b) =>
            a.replace(/^\/+/, "").localeCompare(b.replace(/^\/+/, ""), "en", { numeric: true, sensitivity: "base" }),
        );
        if (!client || !tags.length || !canRun()) {
            return;
        }

        labelsState.set({ busy: true });
        try {
            // 1. every tag as /TAG — replacing or adding to what is there
            const first = tags.map(withSlash);
            const labels1 = first.map((fullname) => ({ fullname }));
            const res1 = mode === "replace" ? await client.labelsSet(labels1) : await client.labelsAdd(labels1);
            if (res1.error) {
                const message = res1.error.msg;
                log(tags.map((tag) => ({ tag, result: "error", message })));
                toast.error(message, { title: "Add labels" });
                return;
            }
            const missed1 = new Set(res1.data?.missed.map((m) => m.toLowerCase()));
            const matched = new Map<string, string>(); // tag -> matched fullname
            tags.forEach((tag, i) => {
                if (!missed1.has(first[i].toLowerCase())) {
                    matched.set(tag, first[i]);
                }
            });

            // 2. tags pasted without "/" that missed: try them as pasted
            const retry = tags.filter((tag) => !matched.has(tag) && !tag.startsWith("/"));
            if (retry.length) {
                const res2 = await client.labelsAdd(retry.map((fullname) => ({ fullname })));
                if (res2.data) {
                    const missed2 = new Set(res2.data.missed.map((m) => m.toLowerCase()));
                    retry.filter((tag) => !missed2.has(tag.toLowerCase())).forEach((tag) => matched.set(tag, tag));
                }
            }

            log(tags.map((tag) => {
                const m = matched.get(tag);
                return m ? { tag, matched: m, result: "added" } : { tag, result: "not-found" };
            }));

            const found = [...matched.values()];

            // 3. restore the original colour of what was found
            if (resetColor && found.length) {
                const list = encodeNameList(found.map((fullname) => ({ fullname, color: "default" })));
                const rc = await client.colorRulesApplyList(list, {
                    mode: { type: "custom-color", color: "default", base: "none" },
                });
                if (rc.error) {
                    toast.error(rc.error.msg, { title: "Reset colour" });
                }
            }

            // 4. one viewpoint per labelled tag, appended after the existing ones
            let vpText = "";
            if (viewpoints && found.length) {
                const vp = await client.viewpointsAddFromLabels({ fullnames: found, showViewer: true });
                if (vp.error) {
                    toast.error(vp.error.msg, { title: "Viewpoints" });
                } else if (vp.data) {
                    const { added, skipped, ignored } = vp.data;
                    vpText = ` ${plural(added, "viewpoint")} created` + (skipped ? `, ${skipped} already existed` : "") + ".";
                    if (!added && !skipped) {
                        toast.warning(
                            `No viewpoints were created (Web3D found ${ignored} label(s) it could not use). ` +
                                "Close the Viewpoint Editor and try again.",
                            { title: "Viewpoints" },
                        );
                    }
                }
            }

            const missedCount = tags.length - matched.size;
            const summary = `${plural(matched.size, "label")} added` +
                (missedCount ? `, ${missedCount} not found in the loaded models.` : ".") + vpText;
            if (missedCount) {
                toast.warning(summary, { title: "Add labels" });
            } else {
                toast.success(summary);
            }
        } finally {
            labelsState.set({ busy: false });
        }
    },

    /** Remove every label in Web3D (viewpoints are left alone). */
    async removeAll(): Promise<void> {
        const client = getTredespaceClient();
        if (!client || !canRun()) {
            return;
        }
        labelsState.set({ busy: true });
        try {
            const res = await client.labelsClear();
            if (res.error) {
                toast.error(res.error.msg, { title: "Remove labels" });
            } else {
                toast.success("All labels removed from Web3D.");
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
