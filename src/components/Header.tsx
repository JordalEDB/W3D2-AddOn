import { BUILD_DATE, VERSION } from "../version";

/** Logo, title and the Build Stamp. */
export function Header() {
    return (
        <header className="flex shrink-0 items-center gap-3 border-b border-slate-800 bg-slate-900 px-3 py-1.5">
            <div className="flex flex-col items-center leading-none" data-tooltip="Jordal EDB">
                <img src="./jordal-edb-logo.svg" alt="" className="h-7 w-9" />
                <span className="mt-0.5 text-[9px] font-semibold tracking-wide text-violet-400">Jordal EDB</span>
            </div>
            <h1 className="m-0 flex-1 text-sm font-semibold text-slate-100">W3D2 Add-On</h1>
            <div className="text-right text-[10px] leading-tight text-slate-500">
                <div>{VERSION}</div>
                <div>{BUILD_DATE}</div>
            </div>
        </header>
    );
}
