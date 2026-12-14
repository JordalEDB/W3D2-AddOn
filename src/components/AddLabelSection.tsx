import { IconTag, IconTrash } from "@tabler/icons-react";
import { Badge, Button, Collapsible, EmptyState, PropertyList, TextArea } from "@tredespace/ui/widgets";
import { parseTags } from "@utils/tags";
import { useMemo } from "react";
import { labelsActions } from "../state/labels/labels.actions";
import { type LabelLogEntry, labelsState } from "../state/labels/labels.state";
import { viewerState } from "../state/viewer/viewer.state";

const RESULT: Record<LabelLogEntry["result"], { tone: "success" | "warning" | "danger"; text: string }> = {
    added: { tone: "success", text: "Added" },
    "not-found": { tone: "warning", text: "Not found" },
    error: { tone: "danger", text: "Error" },
};

export function AddLabelSection() {
    const { tagsText, busy, log } = labelsState.use();
    const tags = useMemo(() => parseTags(tagsText), [tagsText]);
    const connected = viewerState.useSelect((s) => s.status === "connected");

    return (
        <>
            <Collapsible title="Add labels">
                <TextArea
                    label="Tags"
                    value={tagsText}
                    onChange={labelsActions.setTagsText}
                    onClear={labelsActions.clearTags}
                    rows={6}
                    minHeight={90}
                    placeholder={"Example:\n/A-01L00101A,/A-01L00102A,/A-01TT0103\n/A-01PT0104 /A-01XV0106\n/A-01L00105A"}
                    tooltip="Paste tags separated by commas, semicolons, spaces or new lines (an Excel column works too)."
                    disabled={!connected}
                />
                <div className="mt-2 flex items-center gap-2">
                    <span className="flex-1 text-slate-500">
                        {tags.length ? `${tags.length} unique tag${tags.length === 1 ? "" : "s"}` : "No tags yet"}
                    </span>
                    <Button
                        variant="primary"
                        icon={<IconTag />}
                        onClick={() => void labelsActions.add()}
                        disabled={!connected || !tags.length}
                        loading={busy}
                        shortcut="labels.add"
                    >
                        {tags.length > 1 ? `Add ${tags.length} labels` : "Add label"}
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
                                    <span className="min-w-0 flex-1 truncate font-mono">{e.fullname}</span>
                                    <Badge tone={RESULT[e.result].tone} tooltip={e.message}>
                                        {RESULT[e.result].text}
                                    </Badge>
                                </span>
                            ),
                        }))}
                    />
                )}
            </Collapsible>
        </>
    );
}
