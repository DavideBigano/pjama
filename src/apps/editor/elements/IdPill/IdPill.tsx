import { useClipboard } from '../../hooks/useClipboard';
import type { Uuid } from '../../model/types';
import styles from './IdPill.module.css';

const FEEDBACK_TEXT = { copied: 'Copied', failed: 'Copy failed' } as const;

interface IdPillProps {
    id: Uuid;
}

/** The first group of a UUID, enough to tell items apart at a glance. */
export function getShortId(id: Uuid): string {
    return id.slice(0, 8);
}

/** An item id shown trimmed; clicking it copies the full id and briefly tells whether that worked. */
export function IdPill({ id }: IdPillProps) {
    const { outcome, copy } = useClipboard();

    const shortId = getShortId(id);
    return (
        <button
            type="button"
            className={styles.pill}
            aria-label={`Copy id ${shortId}`}
            title={id}
            onClick={() => copy(id)}
        >
            {outcome ? FEEDBACK_TEXT[outcome] : shortId}
        </button>
    );
}
