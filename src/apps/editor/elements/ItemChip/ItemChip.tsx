import { getItemIcon } from '../../icons/icons';
import type { Item } from '../../model/types';
import { getItemHref } from '../../routes/routes';
import { Chip } from '../Chip/Chip';
import { getShortId } from '../IdPill/IdPill';
import styles from './ItemChip.module.css';

interface ItemChipProps<I extends Item & { name?: string }> {
    item: I;
    /** Shows a remove button that calls it. */
    onRemove?: (item: I) => void;
}

/**
 * Converts a type's name to a readable label.
 * @example `@pjama/use-case` => `Use case`
 */
export function getTypeLabel(type: string): string {
    const name = type.slice(type.lastIndexOf('/') + 1).replaceAll('-', ' ');
    return name.charAt(0).toUpperCase() + name.slice(1);
}

/**
 * An item shown by its type icon and name, or its type and short id when
 * unnamed, linking to its page.
 */
export function ItemChip<I extends Item & { name?: string }>({
    item,
    onRemove,
}: ItemChipProps<I>) {
    const typeLabel = getTypeLabel(item.type);
    const shortId = getShortId(item.id);

    return (
        <Chip
            label={item.name || `${typeLabel} ${shortId}`}
            icon={getItemIcon(item.type)}
            href={getItemHref(item.id)}
            onRemove={onRemove && (() => onRemove(item))}
        >
            {item.name ? undefined : (
                <span className={styles.unnamed}>
                    <span className={styles.type}>{typeLabel}</span>
                    <span className={styles.shortId}>{shortId}</span>
                </span>
            )}
        </Chip>
    );
}
