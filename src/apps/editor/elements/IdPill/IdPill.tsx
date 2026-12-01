import { useClipboard } from '../../hooks/useClipboard';
import { CopyIcon } from '../../icons/icons';
import type { Uuid } from '../../model/types';
import styles from './IdPill.module.css';

/** Kept no longer than a short id, so the pill keeps its width in every state. */
const FEEDBACK_TEXT = { copied: 'Copied', failed: 'Failed' } as const;

interface IdPillProps {
    id: Uuid;
}

/** The first group of a UUID, enough to tell items apart at a glance. */
export function getShortId(id: Uuid): string {
    return id.slice(0, 8);
}

/**
 * An item id shown trimmed; clicking it copies the full id and briefly tells whether that worked.
 * Hovering or focusing it fades the id's end under a copy icon.
 * Every state is laid out at once, the inactive ones hidden, so the pill is as wide as the longest.
 */
export function IdPill({ id }: IdPillProps) {
    const { outcome, copy } = useClipboard();

    const shortId = getShortId(id);
    return (
        <>
            <button
                type="button"
                className={styles.pill}
                aria-label={`Copy id ${shortId}`}
                title={id}
                onClick={() => copy(id)}
            >
                <span className={getFaceClass(!outcome)}>
                    <span className={styles.id}>{shortId}</span>
                    <CopyIcon aria-hidden className={styles.icon} />
                </span>
                <span className={getFaceClass(outcome === 'copied')}>
                    {FEEDBACK_TEXT.copied}
                </span>
                <span className={getFaceClass(outcome === 'failed')}>
                    {FEEDBACK_TEXT.failed}
                </span>
            </button>
            {/* The button's label hides its content from screen readers, so the outcome is announced here */}
            <span role="status" className={styles.announcement}>
                {outcome && `${FEEDBACK_TEXT[outcome]}: ${shortId}`}
            </span>
        </>
    );
}

/** The class of one of the pill's states, hidden unless active. */
function getFaceClass(active: boolean): string {
    return active ? styles.face : `${styles.face} ${styles.inactive}`;
}
