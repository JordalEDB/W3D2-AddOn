import { createStore } from "@tredespace/ui/lib";

export type LabelLogEntry = Readonly<{
    id: number;
    time: string;
    /** the tag as pasted */
    tag: string;
    /** the fullname Web3D matched (may differ from `tag` by a leading "/") */
    matched?: string;
    result: "added" | "not-found" | "error";
    message?: string;
}>;

/** `add` keeps the labels already in Web3D; `replace` removes them first. */
export type LabelMode = "add" | "replace";

export type LabelsState = Readonly<{
    /** the Tags field, as typed / pasted */
    tagsText: string;
    mode: LabelMode;
    /** also create one viewpoint per labelled tag */
    viewpoints: boolean;
    /** restore the original colour of every found item */
    resetColor: boolean;
    busy: boolean;
    /** newest first */
    log: readonly LabelLogEntry[];
}>;

export const labelsState = createStore<LabelsState>({
    tagsText: "",
    mode: "add",
    viewpoints: true,
    resetColor: true,
    busy: false,
    log: [],
});
