import { Badge, Collapsible, PropertyList, type PropertyRow } from "@tredespace/ui/widgets";
import { themeState } from "../state/theme/theme.state";
import { type ViewerStatus, viewerState } from "../state/viewer/viewer.state";

type Tone = "neutral" | "info" | "success" | "warning" | "danger";

const STATUS: Record<ViewerStatus, { tone: Tone; text: string; hint: string }> = {
    connecting: { tone: "info", text: "Connecting", hint: "Waiting for Web3D to answer." },
    connected: { tone: "success", text: "Connected", hint: "Web3D answers commands from this add-on." },
    reloading: { tone: "warning", text: "Reloading", hint: "Web3D is reloading; the add-on reconnects by itself." },
    standalone: { tone: "danger", text: "Not in Web3D", hint: "Open this add-on from Web3D (External ribbon)." },
    "no-answer": {
        tone: "danger",
        text: "No answer",
        hint: "Web3D did not answer. Is this add-on's origin allowed under Settings → External?",
    },
};

export function ConnectionSection() {
    const { status, version, api } = viewerState.use();
    const theme = themeState.useSelect((s) => s.theme);
    const s = STATUS[status];

    const rows: PropertyRow[] = [
        { key: "status", label: "Viewer", value: <Badge tone={s.tone} tooltip={s.hint}>{s.text}</Badge> },
        { key: "version", label: "Web3D version", value: version ?? "—" },
        { key: "api", label: "API protocol", value: api ?? "—" },
        { key: "theme", label: "Theme", value: theme === "dark" ? "Dark" : "Light", tooltip: "Follows the Web3D theme" },
    ];

    return (
        <Collapsible title="Connection" info="The add-on talks to Web3D over postMessage and follows its theme.">
            <PropertyList rows={rows} labelWidth={110} />
        </Collapsible>
    );
}
