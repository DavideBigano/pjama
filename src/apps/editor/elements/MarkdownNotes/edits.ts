/** A replacement of the text between two offsets. */
export interface TextEdit {
    start: number;
    end: number;
    text: string;
}

/** Replaces text in the editor in a way that preserves the textarea's history. */
export function applyEdit(editor: HTMLTextAreaElement, edit: TextEdit) {
    editor.setSelectionRange(edit.start, edit.end);
    // execCommand keeps the edit in history; setting the value would clear it
    const applied = edit.text
        ? document.execCommand('insertText', false, edit.text)
        : document.execCommand('delete');
    if (!applied) {
        editor.setRangeText(edit.text, edit.start, edit.end, 'end');
    }
}

const TASK_MARKERS = [
    /^\s*[-*+] +\[[ xX]\] /, // `- [ ] `
    /^\s*\d+[.)] +\[[ xX]\] /, // `1. [ ] `
];

const MARKERS = [
    ...TASK_MARKERS,
    /^\s*[-*+] +/, // `- `
    /^\s*\d+[.)] +/, // `1. `
    /^\s*> /, // `> `
];

/**
 * Finds what Enter does at the caret in a list item or quote: starts the next item
 * with the same marker, numbered one up and unticked, or removes the marker of an
 * empty item to end the list.
 * Finds nothing outside lists and quotes, or with the caret inside the marker.
 */
export function getListEdit(
    value: string,
    caret: number,
): TextEdit | undefined {
    const lineStart = value.lastIndexOf('\n', caret - 1) + 1;
    const line = getLine(value, lineStart);
    const marker = findMarker(line, MARKERS);

    if (!marker || caret - lineStart < marker.length) {
        return undefined;
    }

    if (line === marker) {
        return { start: lineStart, end: lineStart + line.length, text: '' };
    }

    const nextMarker = marker
        .replace(/\d+/, (number) => String(Number(number) + 1))
        .replace(/\[[xX]\]/, '[ ]');
    return { start: caret, end: caret, text: `\n${nextMarker}` };
}

/**
 * Indents, or outdents, every line the selection touches by four spaces, keeping
 * the selection on the same text. A selection ending at the start of a line leaves
 * that line alone.
 * @returns the edit and the selection to restore after the edit is applied.
 */
export function getIndentEdit(
    value: string,
    start: number,
    end: number,
    outdent: boolean,
): {
    edit: TextEdit;
    selection: { start: number; end: number };
} {
    const INDENT = '    ';
    // Up to one indent's worth of leading whitespace
    const LEADING_INDENT = /^(?: {1,4}|\t)/;

    const lastEnd = end > start && value[end - 1] === '\n' ? end - 1 : end;
    const blockStart = value.lastIndexOf('\n', start - 1) + 1;
    const lineEnd = value.indexOf('\n', lastEnd);
    const blockEnd = lineEnd === -1 ? value.length : lineEnd;
    const lines = value.slice(blockStart, blockEnd).split('\n');
    const changed = lines.map((line) =>
        outdent ? line.replace(LEADING_INDENT, '') : INDENT + line,
    );
    const firstShift = changed[0].length - lines[0].length;
    const totalShift = changed.join('\n').length - (blockEnd - blockStart);
    return {
        edit: { start: blockStart, end: blockEnd, text: changed.join('\n') },
        selection: {
            start: Math.max(blockStart, start + firstShift),
            end: Math.max(blockStart, end + totalShift),
        },
    };
}

/** Finds the edit ticking or unticking the task of the list item starting at the offset; finds nothing if the item isn't a task. */
export function getTaskToggleEdit(
    value: string,
    itemStart: number,
): TextEdit | undefined {
    const BOX_LENGTH = 4; // == '[ ] '.length()

    const marker = findMarker(getLine(value, itemStart), TASK_MARKERS);
    if (!marker) {
        return undefined;
    }

    const boxStart = itemStart + marker.length - BOX_LENGTH;
    const toggledBox = marker.endsWith('[ ] ') ? '[x] ' : '[ ] ';
    return { start: boxStart, end: boxStart + BOX_LENGTH, text: toggledBox };
}

/** The line starting at the offset, without its line break. */
function getLine(value: string, lineStart: number): string {
    const lineEnd = value.indexOf('\n', lineStart);
    return value.slice(lineStart, lineEnd === -1 ? undefined : lineEnd);
}

/** Finds the first of the markers the line starts with. */
function findMarker(line: string, markers: RegExp[]): string | undefined {
    return markers
        .map((marker) => line.match(marker)?.[0])
        .find((match) => match !== undefined);
}
