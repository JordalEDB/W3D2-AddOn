import { IconTag, IconTrash } from "@tabler/icons-react";
import { Badge, Button, Collapsible, EmptyState, PropertyList, TextInput } from "@tredespace/ui/widgets";
import { labelsActions } from "../state/labels/labels.actions";
import { type LabelLogEntry, labelsState } from "../state/labels/labels.state";
import { viewerState } from "../state/viewer/viewer.state";

const RESULT: Record<LabelLogEntry["result"], { tone: "success" | "warning" | "danger"; text: string }> = {
    added: { tone: "success", text: "Added" },
    "not-found": { tone: "warning", text: "Not found" },
    error: { tone: "danger", text: "Error" },
};

export function AddLabelSection() {
    const { fullname, busy, log } = labelsState.use();
    const connected = viewerState.useSelect((s) => s.status === "connected");

    return (
        <>
            <Collapsible title="Add label">
                <div className="flex items-end gap-2">
                    <TextInput
                        label="Fullname"
                        labelPosition="left"
                        labelWidth={70}
                        className="min-w-0 flex-1"
                        value={fullname}
                        onChange={labelsActions.setFullname}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.ctrlKey) {
                                e.preventDefault();
                                void labelsActions.add();
                            }
                        }}
                        placeholder="/TP400-PIPE-01"
                        tooltip="Fullname of the item to label. The label shows the item's name."
                        disabled={!connected}
                    />
                    <Button
                        variant="primary"
                        icon={<IconTag />}
                        onClick={() => void labelsActions.add()}
                        disabled={!connected || !fullname.trim()}
                        loading={busy}
                        shortcut="labels.add"
                    >
                        Add label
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
