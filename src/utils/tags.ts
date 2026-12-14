/**
 * Parse pasted tags the same way the Aize Tag To 3D Tool does: tags may be
 * separated by commas, semicolons, spaces, tabs or new lines (one per line,
 * pasted from an Excel column, or mixed). Empty entries are dropped and
 * duplicates removed (case-insensitive, as Web3D matches names), keeping the
 * first spelling and the original order. `A-01` and `/A-01` count as the same
 * tag, since both are tried as `/A-01` first.
 */
export function parseTags(text: string): string[] {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const raw of text.split(/[\s,;]+/)) {
        const tag = raw.trim();
        const key = withSlash(tag).toLowerCase();
        if (tag && !seen.has(key)) {
            seen.add(key);
            out.push(tag);
        }
    }
    return out;
}

/** Web3D fullnames start with "/": the form a tag is tried in first. */
export function withSlash(tag: string): string {
    return tag.startsWith("/") ? tag : `/${tag}`;
}
