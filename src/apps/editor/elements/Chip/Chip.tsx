import type { ReactNode } from 'react';
import { type Icon, RemoveIcon } from '../../icons/icons';
import styles from './Chip.module.css';

/** What a chip shows and where it links. */
export interface ChipContent {
    /** The chip's text: shown, its tooltip when truncated and its remove button's name. */
    label: string;
    /** Replaces how the label is shown, e.g. with styled parts. */
    children?: ReactNode;
    icon?: Icon;
    /** Makes the chip a link to it. */
    href?: string;
}

interface ChipProps extends ChipContent {
    /** Shows a remove button that calls it. */
    onRemove?: () => void;
    /** Set on its link and remove button: -1 keeps them out of the Tab order. */
    tabIndex?: 0 | -1;
    /** Shows it highlighted, e.g. as the current chip of a list keeping the focus elsewhere. Default false. */
    highlighted?: boolean;
}

/** A small tag, optionally led by an icon, linking somewhere and removable. */
export function Chip({
    label,
    children,
    icon: ChipIcon,
    href,
    onRemove,
    tabIndex,
    highlighted = false,
}: ChipProps) {
    const content = (
        <>
            {ChipIcon && <ChipIcon aria-hidden />}
            <span className={styles.label} title={label}>
                {children ?? label}
            </span>
        </>
    );

    return (
        <span
            className={`${styles.chip} ${highlighted ? styles.highlighted : ''}`}
        >
            {href ? (
                <a
                    className={`${styles.content} ${styles.link}`}
                    href={href}
                    tabIndex={tabIndex}
                >
                    {content}
                </a>
            ) : (
                <span className={styles.content}>{content}</span>
            )}
            {onRemove && (
                <button
                    type="button"
                    className={styles.remove}
                    tabIndex={tabIndex}
                    aria-label={`Remove ${label}`}
                    title={`Remove ${label}`}
                    onClick={onRemove}
                >
                    <RemoveIcon aria-hidden />
                </button>
            )}
        </span>
    );
}
