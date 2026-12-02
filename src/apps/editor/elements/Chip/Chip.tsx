import type { ReactNode } from 'react';
import { type Icon, RemoveIcon } from '../../icons/icons';
import styles from './Chip.module.css';

interface ChipProps {
    /** The chip's text: shown, its tooltip when truncated and its remove button's name. */
    label: string;
    /** Replaces how the label is shown, e.g. with styled parts. */
    children?: ReactNode;
    icon?: Icon;
    /** Makes the chip a link to it. */
    href?: string;
    /** Shows a remove button that calls it. */
    onRemove?: () => void;
}

/** A small tag, optionally led by an icon, linking somewhere and removable. */
export function Chip({
    label,
    children,
    icon: ChipIcon,
    href,
    onRemove,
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
        <span className={styles.chip}>
            {href ? (
                <a className={`${styles.content} ${styles.link}`} href={href}>
                    {content}
                </a>
            ) : (
                <span className={styles.content}>{content}</span>
            )}
            {onRemove && (
                <button
                    type="button"
                    className={styles.remove}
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
