import { useEffect, useState } from 'react';

/** How long the outcome of a copy shows, in milliseconds. */
const FEEDBACK_MS = 1500;

/** The outcome of the last copy, while it shows. */
export type CopyOutcome = 'copied' | 'failed';

/** Copies text, keeping the outcome for a moment so the UI can tell whether it worked. */
export function useCopy(
    copyFn: (text: string) => Promise<void> = writeToClipboard,
): {
    outcome: CopyOutcome | null;
    copyText: (text: string) => void;
} {
    const [outcome, setOutcome] = useState<CopyOutcome | null>(null);

    useEffect(() => {
        if (!outcome) {
            return;
        }
        const timeout = setTimeout(() => setOutcome(null), FEEDBACK_MS);
        return () => clearTimeout(timeout);
    }, [outcome]);

    const copyText = (text: string) => {
        copyFn(text).then(
            () => setOutcome('copied'),
            () => setOutcome('failed'),
        );
    };
    return { outcome, copyText };
}

/** Writes the text to the browser's clipboard. */
function writeToClipboard(text: string): Promise<void> {
    return navigator.clipboard.writeText(text);
}
