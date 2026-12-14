import { IconTag, IconTagOff, IconTrash } from "@tabler/icons-react";
import {
    Badge,
    Button,
    Checkbox,
    Collapsible,
    ConfirmDialogCore,
    EmptyState,
    PropertyList,
    SegmentedControl,
    TextArea,
} from "@tredespace/ui/widgets";
import { parseTags } from "@utils/tags";
import { useMemo, useState } from "react";
import { labelsActions } from "../state/labels/labels.actions";
import { type LabelLogEntry, type LabelMode, labelsState } from "../state/labels/labels.state";
import { viewerState } from "../state/viewer/viewer.state";

const RESULT: Record<LabelLogEntry["result"], { tone: "success" | "warning" | "danger"; text: string }> = {
    added: { tone: "success", text: "Added" },
    "not-found": { tone: "warning", text: "Not found" },
    error: { tone: "danger", text: "Error" },
};

const MODES = [
    { value: "add", label: "Add", tooltip: "Keep the labels already in Web3D and add these" },
    { value: "replace", label: "Replace", tooltip: "Remove the labels already in Web3D, then add these" },
] as const satisfies readonly { value: LabelMode; label: string; tooltip: string }[];

export function AddLabelSection() {
    const { tagsText, mode, viewpoints, resetColor, busy, log } = labelsState.use();
    const tags = useMemo(() => parseTags(tagsText), [tagsText]);
    const connected = viewerState.useSelect((s) => s.status === "connected");
    const [confirmRemove, setConfirmRemove] = useState(false);

    const verb = mode === "replace" ? "Replace with" : "Add";
    const buttonText = tags.length > 1 ? `${verb} ${tags.length} labels` : `${verb} label`;

    return (
        <>
            <Collapsible title="Labels">
                <TextArea
                    label="Tags"
                    value={tagsText}
                    onChange={labelsActions.setTagsText}
                    onClear={labelsActions.clearTags}
                    rows={6}
                    minHeight={90}
                    placeholder={"Example:\nA-01L00101A,A-01L00102A,A-01TT0103\nA-01PT0104 A-01XV0106\n/A-01L00105A"}
                    tooltip="Paste tags separated by commas, semicolons, spaces or new lines (an Excel column works too). Tags without a leading / are tried with one first."
                    disabled={!connected}
                />
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <SegmentedControl value={mode} options={MODES} onChange={labelsActions.setMode} size="sm" disabled={!connected} />
                    <Checkbox
                        checked={viewpoints}
                        onChange={labelsActions.setViewpoints}
                        label="Viewpoint per tag"
                        info="Each labelled tag also gets its own viewpoint in Web3D: named after the tag, with the item selected, its label, and the camera framing it. New viewpoints go below the existing ones, sorted alphabetically; ones that already exist are skipped."
                        disabled={!connected}
                    />
                    <Checkbox
                        checked={resetColor}
                        onChange={labelsActions.setResetColor}
                        label="Reset colour"
                        info="Restore the original colour of every item that was found."
                        disabled={!connected}
                    />
                </div>
                <div className="mt-2 flex items-center gap-2">
                    <span className="flex-1 text-slate-500">
                        {tags.length ? `${tags.length} unique tag${tags.length === 1 ? "" : "s"}` : "No tags yet"}
                    </span>
                    <Button
                        variant="danger"
                        icon={<IconTagOff />}
                        onClick={() => setConfirmRemove(true)}
                        disabled={!connected || busy}
                        tooltip="Remove every label in Web3D (viewpoints are kept)"
                    >
                        Remove all
                    </Button>
                    <Button
                        variant="primary"
                        icon={<IconTag />}
                        onClick={() => void labelsActions.add()}
                        disabled={!connected || !tags.length}
                        loading={busy}
                        shortcut="labels.add"
                    >
                        {buttonText}
                    </Button>
                </div>
            </Collapsible>

            <Collapsible
                title="Log"
                aside={log.length ? <Badge>{log.length}</Badge> : undefined}
                actions={
                    <Button
                        iconOnly
                        size="sm"
                        variant="ghost"
                        icon={<IconTrash />}
                        tooltip="Clear the log"
                        onClick={labelsActions.clearLog}
                        disabled={!log.length}
                    />
                }
            >
                {log.length === 0 ? (
                    <EmptyState>No labels added yet.</EmptyState>
                ) : (
                    <PropertyList
                        divided
                        labelWidth={70}
                        rows={log.map((e) => ({
                            key: String(e.id),
                            label: e.time,
                            value: (
                                <span className="flex min-w-0 items-center gap-2">
                                    <span className="min-w-0 flex-1 truncate font-mono">{e.matched ?? e.tag}</span>
                                    <Badge
                                        tone={RESULT[e.result].tone}
                                        tooltip={e.message ?? (e.matched && e.matched !== e.tag ? `Pasted as ${e.tag}` : undefined)}
                                    >
                                        {RESULT[e.result].text}
                                    </Badge>
                                </span>
                            ),
                        }))}
                    />
                )}
            </Collapsible>

            {confirmRemove && (
                <ConfirmDialogCore
                    title="Remove all labels"
                    message="Every label in Web3D is removed, also labels added by hand. Viewpoints are kept."
                    okLabel="Remove all"
                    cancelLabel="Cancel"
                    onResult={(ok) => {
                        setConfirmRemove(false);
                        if (ok) {
                            void labelsActions.removeAll();
                        }
                    }}
                />
            )}
        </>
    );
}
