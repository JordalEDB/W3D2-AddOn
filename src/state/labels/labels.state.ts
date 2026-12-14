import { createStore } from "@tredespace/ui/lib";

export type LabelLogEntry = Readonly<{
    id: number;
    time: string;
    fullname: string;
    result: "added" | "not-found" | "error";
    message?: string;
}>;

export type LabelsState = Readonly<{
    /** the Tags field, as typed / pasted */
    tagsText: string;
    busy: boolean;
    /** newest first */
    log: readonly LabelLogEntry[];
}>;

export const labelsState = createStore<LabelsState>({ tagsText: "", busy: false, log: [] });
