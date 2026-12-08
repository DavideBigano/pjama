import { getItemIcon } from '../../icons/icons';
import type { Item, Uuid } from '../../model/types';
import { getItemHref } from '../../routes/routes';
import { ChipList } from '../ChipList/ChipList';
import { getShortId } from '../IdPill/IdPill';
import styles from './ItemChipList.module.css';

type NamedItem = Item & { name?: string };

/** Items found by a search, listed together under the label. */
export interface ItemGroup {
    label?: string;
    items: readonly NamedItem[];
}

interface ItemChipListProps {
    items: readonly NamedItem[];
    /** Finds the items matching the searched text, grouped as they are to be listed. */
    search: (query: string) => ItemGroup[];
    /** Called with the id of the item picked. */
    onAdd: (id: Uuid) => void;
    /** Offers to create an item named after the searched text when none found is. */
    onCreate?: (name: string) => void;
    /** Called with the id of the item removed. */
    onRemove: (id: Uuid) => void;
    /** Names the search field, and is shown in it while the list is empty. */
    placeholder: string;
    /** Shown while the list is empty and not being edited. */
    emptyText?: string;
    /** Leaves edit mode once an item is picked or created. Default false. */
    closeOnSelect?: boolean;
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
 * A chip list of items, each linking to its page, searching for the items to add.
 * Chips show an item's type icon and name, or its type and short id when unnamed;
 * options show its type icon, name or type, and short id.
 */
export function ItemChipList({ items, search, ...props }: ItemChipListProps) {
    const entries = items.map((item) => {
        const typeLabel = getTypeLabel(item.type);
        const shortId = getShortId(item.id);

        return {
            key: item.id,
            label: item.name || `${typeLabel} ${shortId}`,
            icon: getItemIcon(item.type),
            href: getItemHref(item.id),
            children: item.name ? undefined : (
                <span className={styles.unnamed}>
                    <span className={styles.type}>{typeLabel}</span>
                    <span className={styles.shortId}>{shortId}</span>
                </span>
            ),
        };
    });

    return (
        <ChipList
            {...props}
            entries={entries}
            search={(query) =>
                search(query).map(({ label, items: found }) => ({
                    label,
                    options: found.map((item) => ({
                        key: item.id,
                        label: item.name || getTypeLabel(item.type),
                        icon: getItemIcon(item.type),
                        detail: getShortId(item.id),
                    })),
                }))
            }
        />
    );
}
