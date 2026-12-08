import {
    type FocusEvent,
    type KeyboardEvent,
    type MouseEvent,
    useEffect,
    useId,
    useRef,
    useState,
} from 'react';
import { AddIcon } from '../../icons/icons';
import { Chip, type ChipContent } from '../Chip/Chip';
import {
    Selector,
    type SelectorGroup,
    type SelectorOption,
} from '../Selector/Selector';

/** An option as a search finds it, before the list makes it selectable. */
export type SearchOption = Pick<
    SelectorOption,
    'key' | 'label' | 'icon' | 'detail'
>;

export type SearchGroup = SelectorGroup<SearchOption>;

import styles from './ChipList.module.css';

/** An entry of the list, shown as a chip. */
export interface ChipEntry extends ChipContent {
    /** Identifies the entry, as the key of the option it was added from. */
    key: string;
}

interface ChipListProps {
    entries: readonly ChipEntry[];
    /** Shown while the list is empty and not being edited. */
    emptyText?: string;
    /** Names the search field, and is shown in it while the list is empty. */
    placeholder: string;
    /** Finds the options matching the searched text, grouped as they are to be listed. */
    search: (query: string) => SearchGroup[];
    /** Called with the key of the option picked, to add at the end. */
    onAdd: (key: string) => void;
    /** Offers to create the searched text when no option found is labelled with it. */
    onCreate?: (label: string) => void;
    /** Called with the key of the entry removed. */
    onRemove: (key: string) => void;
    /** Leaves edit mode once an option is picked or created. Default false. */
    closeOnSelect?: boolean;
}

/**
 * A list of chips. Clicking it, or Enter while it has focus, enters edit mode:
 * typing after the chips searches the options to add, listed below the list.
 * The left and right arrows highlight the chips in turn, and Backspace or
 * Delete remove the highlighted one. Escape, or leaving the list, ends edit mode.
 */
export function ChipList({
    entries,
    emptyText = 'None',
    placeholder,
    search,
    onAdd,
    onCreate,
    onRemove,
    closeOnSelect = false,
}: ChipListProps) {
    const [editing, setEditing] = useState(false);
    // The highlighted entry; the focus stays in the search field
    const [highlightedIndex, setHighlightedIndex] = useState<number | null>(
        null,
    );
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const root = useRef<HTMLDivElement>(null);
    const list = useRef<HTMLDivElement>(null);
    const field = useRef<HTMLInputElement>(null);
    const selectorId = useId();

    const highlighted =
        highlightedIndex !== null && highlightedIndex < entries.length
            ? highlightedIndex
            : null;
    const last = entries.length - 1;
    const found = editing ? search(query) : [];
    const trimmedQuery = query.trim();
    const hasCreateRow =
        onCreate && trimmedQuery && !findOptionLabel(trimmedQuery, found);
    const groups: SelectorGroup[] = excludeOptions(
        found,
        entries.map((entry) => entry.key),
    ).map((group) => ({
        ...group,
        options: group.options.map((option) => ({
            ...option,
            onSelect: () => {
                onAdd(option.key);
                finishPick();
            },
        })),
    }));
    if (hasCreateRow) {
        groups.push({
            options: [
                {
                    key: `${selectorId}-create`,
                    label: `Create “${trimmedQuery}”`,
                    content: (
                        <>
                            Create{' '}
                            <q className={styles.searched}>{trimmedQuery}</q>
                        </>
                    ),
                    icon: AddIcon,
                    tone: 'accent',
                    onSelect: () => {
                        onCreate?.(trimmedQuery);
                        finishPick();
                    },
                },
            ],
        });
    }
    const options = groups.flatMap((group) => group.options);
    const active = Math.min(activeIndex, options.length - 1);

    useEffect(() => {
        if (editing) {
            field.current?.focus();
        }
    }, [editing]);

    useEffect(() => {
        if (!editing) {
            return;
        }
        const leaveOnOutsidePress = (event: PointerEvent) => {
            if (!root.current?.contains(event.target as Node)) {
                setEditing(false);
            }
        };
        document.addEventListener('pointerdown', leaveOnOutsidePress);
        return () =>
            document.removeEventListener('pointerdown', leaveOnOutsidePress);
    }, [editing]);

    const changeQuery = (text: string) => {
        setQuery(text);
        setActiveIndex(0);
        setHighlightedIndex(null);
    };

    const enter = () => {
        setEditing(true);
        changeQuery('');
    };

    const leave = () => {
        setEditing(false);
        list.current?.focus();
    };

    /** Clears the search once an option is picked, and leaves edit mode with closeOnSelect. */
    const finishPick = () => {
        changeQuery('');
        if (closeOnSelect) {
            leave();
        }
    };

    /** Removes the entry and highlights the one given, if any is left there. */
    const remove = (index: number, nextHighlighted: number | null) => {
        onRemove(entries[index].key);
        setHighlightedIndex(last > 0 ? nextHighlighted : null);
    };

    const onListKeyDown = (event: KeyboardEvent) => {
        if (
            !editing &&
            event.key === 'Enter' &&
            event.target === list.current
        ) {
            event.preventDefault();
            enter();
        }
    };

    // Each handler returns early on the keys it leaves to the field, and prevents the rest
    const onEntryKeyDown = (event: KeyboardEvent, index: number) => {
        switch (event.key) {
            case 'ArrowLeft':
                setHighlightedIndex(Math.max(index - 1, 0));
                break;
            case 'ArrowRight':
                setHighlightedIndex(index < last ? index + 1 : null);
                break;
            case 'Backspace':
                remove(index, Math.max(index - 1, 0));
                break;
            case 'Delete':
                remove(index, index < last ? index : null);
                break;
            case 'ArrowDown':
            case 'ArrowUp':
            case 'Enter':
                setHighlightedIndex(null);
                break;
            case 'Escape':
                leave();
                break;
            default:
                return;
        }
        event.preventDefault();
    };

    const onFieldKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (highlighted !== null) {
            onEntryKeyDown(event, highlighted);
            return;
        }
        const { selectionStart, selectionEnd } = event.currentTarget;
        const atStart = selectionStart === 0 && selectionEnd === 0;
        const count = options.length;
        switch (event.key) {
            case 'ArrowDown':
                if (!count) {
                    return;
                }
                setActiveIndex((active + 1) % count);
                break;
            case 'ArrowUp':
                if (!count) {
                    return;
                }
                setActiveIndex((active - 1 + count) % count);
                break;
            case 'Enter':
                if (!count) {
                    return;
                }
                options[active].onSelect();
                break;
            case 'Escape':
                leave();
                break;
            case 'ArrowLeft':
            case 'Backspace':
                if (!atStart || !entries.length) {
                    return;
                }
                setHighlightedIndex(last);
                break;
            default:
                return;
        }
        event.preventDefault();
    };

    // Keeps the focus in the search field while editing
    const keepFieldFocused = (event: MouseEvent) => {
        if (editing && event.target !== field.current) {
            event.preventDefault();
        }
    };

    const onListClick = (event: MouseEvent) => {
        if (!editing) {
            enter();
            return;
        }
        const target = event.target as HTMLElement;
        if (target.closest('button') || target === field.current) {
            return;
        }
        // Clicking an entry highlights it rather than following its link
        event.preventDefault();
        const entry = target.closest<HTMLElement>('[data-index]');
        setHighlightedIndex(entry ? Number(entry.dataset.index) : null);
    };

    const leaveOnFocusOut = (event: FocusEvent) => {
        if (!root.current?.contains(event.relatedTarget)) {
            setEditing(false);
        }
    };

    return (
        // biome-ignore lint/a11y/noStaticElementInteractions: only keeps the focus in the search field and notices it leaving
        <div
            ref={root}
            className={styles.root}
            onMouseDown={keepFieldFocused}
            onBlur={leaveOnFocusOut}
        >
            {/* biome-ignore lint/a11y/noStaticElementInteractions: a focusable container holding links and buttons; no role fits without hiding them */}
            <div
                ref={list}
                tabIndex={editing ? -1 : 0}
                className={`${styles.list} ${editing ? styles.editing : ''}`}
                onClick={onListClick}
                onKeyDown={onListKeyDown}
            >
                {entries.map(({ key, ...content }, index) => (
                    <span key={key} className={styles.entry} data-index={index}>
                        <Chip
                            {...content}
                            onRemove={
                                editing ? () => remove(index, null) : undefined
                            }
                            // The arrows move through the chips while editing, rather than Tab
                            tabIndex={editing ? -1 : undefined}
                            highlighted={editing && index === highlighted}
                        />
                    </span>
                ))}
                {!entries.length && !editing && (
                    <span className={styles.empty}>{emptyText}</span>
                )}
                {editing && (
                    <input
                        ref={field}
                        className={`${styles.field} ${highlighted !== null ? styles.away : ''}`}
                        role="combobox"
                        aria-label={placeholder}
                        aria-expanded
                        aria-controls={selectorId}
                        aria-autocomplete="list"
                        aria-activedescendant={
                            options.length && highlighted === null
                                ? `${selectorId}-${active}`
                                : undefined
                        }
                        placeholder={entries.length ? undefined : placeholder}
                        value={query}
                        onChange={(event) => changeQuery(event.target.value)}
                        onKeyDown={onFieldKeyDown}
                    />
                )}
            </div>
            {editing && (
                <div className={styles.popover}>
                    <Selector
                        id={selectorId}
                        groups={groups}
                        // No option is active while an entry is highlighted: Enter acts on neither
                        activeIndex={highlighted === null ? active : -1}
                        onActivate={(index) => {
                            setHighlightedIndex(null);
                            setActiveIndex(index);
                        }}
                        emptyText={
                            query.trim()
                                ? 'Nothing found'
                                : 'Nothing left to add'
                        }
                        hint="Esc to close"
                    />
                </div>
            )}
        </div>
    );
}

/** Filters out the options in @param groups that match a key in @param excludedKeys. */
export function excludeOptions(
    groups: SearchGroup[],
    excludedKeys: readonly string[],
): SearchGroup[] {
    return groups
        .map((group) => ({
            ...group,
            options: group.options.filter(
                (option) => !excludedKeys.includes(option.key),
            ),
        }))
        .filter((group) => group.options.length);
}

/** Finds if the there is an option in @param groups with the same label as @param text. */
export function findOptionLabel(text: string, groups: SearchGroup[]): boolean {
    return groups.some((group) =>
        group.options.some(
            (option) => option.label.toLowerCase() === text.toLowerCase(),
        ),
    );
}
