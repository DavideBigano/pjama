import { getItemIcon, RemoveIcon } from '../../icons/icons';
import type { Item } from '../../model/types';
import { getItemHref } from '../../routes/routes';
import { getShortId } from '../IdPill/IdPill';
import styles from './ItemChip.module.css';

interface ItemChipProps<I extends Item & { name?: string }> {
    item: I;
    /** Shows a remove button that calls it. */
    onRemove?: (item: I) => void;
}

/** A type's name for people: `@pjama/use-case` reads `Use case`. */
export function getTypeLabel(type: string): string {
    const name = type.slice(type.lastIndexOf('/') + 1).replaceAll('-', ' ');
    return name.charAt(0).toUpperCase() + name.slice(1);
}

/** An item shown by its type icon and name, or its type and short id when unnamed, linking to its page. */
export function ItemChip<I extends Item & { name?: string }>({
    item,
    onRemove,
}: ItemChipProps<I>) {
    const ItemIcon = getItemIcon(item.type);
    const name =
        item.name || `${getTypeLabel(item.type)} ${getShortId(item.id)}`;
    return (
        <span className={styles.chip}>
            <a className={styles.link} href={getItemHref(item.id)}>
                <ItemIcon aria-hidden />
                <span className={styles.name} title={name}>
                    {item.name || (
                        <>
                            {getTypeLabel(item.type)}{' '}
                            <span className={styles.shortId}>
                                {getShortId(item.id)}
                            </span>
                        </>
                    )}
                </span>
            </a>
            {onRemove && (
                <button
                    type="button"
                    className={styles.remove}
                    aria-label={`Remove ${name}`}
                    title={`Remove ${name}`}
                    onClick={() => onRemove(item)}
                >
                    <RemoveIcon aria-hidden />
                </button>
            )}
        </span>
    );
}
