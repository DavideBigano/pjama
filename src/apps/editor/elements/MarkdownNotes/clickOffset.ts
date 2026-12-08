/**
 * Finds the offset in the markdown of the character clicked in its rendering.
 * Matches the clicked element's text nodes, in order, against its source,
 * so it misses when the source spells the text differently, e.g. with an entity.
 */
export function findClickOffset(
    event: { clientX: number; clientY: number },
    source: string,
): number | undefined {
    const caret = findCaret(event.clientX, event.clientY);
    const element = caret?.node.parentElement?.closest<HTMLElement>(
        '[data-source-start]',
    );
    if (!caret || !element) {
        return undefined;
    }
    let cursor = Number(element.dataset.sourceStart);
    const end = Number(element.dataset.sourceEnd);
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? '';
        const index = source.indexOf(text, cursor);
        if (index === -1 || index + text.length > end) {
            return undefined;
        }
        if (node === caret.node) {
            return index + caret.offset;
        }
        cursor = index + text.length;
    }
    return undefined;
}

/** Finds the text node and the offset in it under a point of the viewport. */
function findCaret(
    x: number,
    y: number,
): { node: Node; offset: number } | undefined {
    if (document.caretPositionFromPoint) {
        const position = document.caretPositionFromPoint(x, y);
        return position
            ? { node: position.offsetNode, offset: position.offset }
            : undefined;
    }
    // Safari before 26 only has the older API
    const range = document.caretRangeFromPoint?.(x, y);
    return range
        ? { node: range.startContainer, offset: range.startOffset }
        : undefined;
}
