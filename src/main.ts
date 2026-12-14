import { getTredespaceClient } from "@utils/viewer";
import { VERSION, BUILD_DATE } from "./version";

// -----------------------------------------------------------------------------
// DOM
// -----------------------------------------------------------------------------

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const connStatus = $("conn-status");
const connText = $("conn-text");
const fullnameInput = $<HTMLInputElement>("label-fullname");
const addButton = $<HTMLButtonElement>("label-add");
const logBody = $("log");

$("stamp-version").textContent = VERSION;
$("stamp-date").textContent = BUILD_DATE;

function setStatus(state: "wait" | "ok" | "error", text: string) {
    connStatus.dataset.state = state;
    connText.textContent = text;
}

function log(fullname: string, result: string, ok: boolean) {
    const tr = document.createElement("tr");
    const time = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    for (const text of [time, fullname, result]) {
        const td = document.createElement("td");
        td.textContent = text;
        tr.appendChild(td);
    }
    tr.lastElementChild?.classList.add(ok ? "ok" : "fail");
    logBody.prepend(tr);
}

// -----------------------------------------------------------------------------
// Viewer connection
// -----------------------------------------------------------------------------

const client = getTredespaceClient();

if (!client) {
    setStatus("error", "Not connected — open this add-on from Web3D.");
} else {
    client
        .ready({ timeoutMs: 15_000 })
        .then((info) => {
            setStatus("ok", `Connected — Web3D ${info.version} (API ${info.api})`);
            addButton.disabled = false;
            fullnameInput.focus();
        })
        .catch(() => {
            setStatus("error", "No answer from Web3D. Is this add-on's origin allowed in the viewer?");
        });

    client.onAppBye(() => {
        setStatus("wait", "Viewer reloading…");
        addButton.disabled = true;
    });
    client.onAppReady((info) => {
        setStatus("ok", `Connected — Web3D ${info.version} (API ${info.api})`);
        addButton.disabled = false;
    });
}

// -----------------------------------------------------------------------------
// Add label
// -----------------------------------------------------------------------------

async function addLabel() {
    const fullname = fullnameInput.value.trim();
    if (!client || !fullname || addButton.disabled) {
        return;
    }
    addButton.disabled = true;
    try {
        const res = await client.labelsAdd([{ fullname }]);
        if (res.error) {
            log(fullname, `Error: ${res.error.msg}`, false);
        } else if (res.data && res.data.missed.length) {
            log(fullname, "Not found", false);
        } else {
            log(fullname, "Added", true);
            fullnameInput.select();
        }
    } finally {
        addButton.disabled = false;
    }
}

addButton.addEventListener("click", () => void addLabel());
fullnameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        void addLabel();
    }
});
