/**
 * Parse pasted tags the same way the Aize Tag To 3D Tool does: tags may be
 * separated by commas, semicolons, spaces, tabs or new lines (one per line,
 * pasted from an Excel column, or mixed). Empty entries are dropped and
 * duplicates removed (case-insensitive, as Web3D matches names), keeping the
 * first spelling and the original order.
 */
export function parseTags(text: string): string[] {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const raw of text.split(/[\s,;]+/)) {
        const tag = raw.trim();
        const key = tag.toLowerCase();
        if (tag && !seen.has(key)) {
            seen.add(key);
            out.push(tag);
        }
    }
    return out;
}
