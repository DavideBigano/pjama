import type { ReactNode } from 'react';
import type { Icon } from '../../icons/icons';
import styles from './Selector.module.css';

export interface SelectorOption {
    key: string;
    label: string;
    /** Replaces how the label is shown, e.g. with styled parts. */
    content?: ReactNode;
    icon?: Icon;
    /** Shown faint on the right, e.g. a short id. */
    detail?: string;
    /** Sets it apart from the options found, e.g. an offer to create. */
    tone?: 'accent';
    /** Called when the option is clicked, or chosen from the field searching. */
    onSelect: () => void;
}

/** Options listed together, under their label when there is one. */
export interface SelectorGroup<Option = SelectorOption> {
    label?: string;
    options: Option[];
}

interface SelectorProps {
    /** Ids the listbox and, suffixed with their index, its options. */
    id: string;
    /** The options to list, grouped. */
    groups: SelectorGroup[];
    /** The index, among all the options, of the one the keyboard is on. */
    activeIndex: number;
    /** Called with the index of the option the mouse moves over, to make it the active one. */
    onActivate: (index: number) => void;
    /** Shown when there is no option. */
    emptyText: string;
    /** Shown in a bar under the options, e.g. a keyboard tip. */
    hint?: string;
}

/** The options of a search, grouped, as a listbox driven by the field searching. */
export function Selector({
    id,
    groups,
    activeIndex,
    onActivate,
    emptyText,
    hint,
}: SelectorProps) {
    let index = 0;
    const renderOption = (option: SelectorOption) => {
        const optionIndex = index++;
        return (
            // biome-ignore lint/a11y/useKeyWithClickEvents: the field searching handles the keyboard, through aria-activedescendant
            <div
                key={option.key}
                id={`${id}-${optionIndex}`}
                role="option"
                tabIndex={-1}
                aria-selected={optionIndex === activeIndex}
                className={`${styles.option} ${option.tone === 'accent' ? styles.accent : ''}`}
                onClick={option.onSelect}
                // Movement rather than entering, so options scrolling under a still mouse don't take over
                onMouseMove={() => onActivate(optionIndex)}
            >
                {option.icon && <option.icon aria-hidden />}
                <span className={styles.label}>
                    {option.content ?? option.label}
                </span>
                {option.detail && (
                    <span className={styles.detail}>{option.detail}</span>
                )}
            </div>
        );
    };

    return (
        // biome-ignore lint/a11y/noStaticElementInteractions: only keeps the focus in the field searching
        <div
            className={styles.selector}
            onMouseDown={(event) => event.preventDefault()}
        >
            {groups.some((group) => group.options.length) ? (
                <div id={id} role="listbox" className={styles.options}>
                    {groups.flatMap((group, groupIndex) => {
                        const options = group.options.map(renderOption);
                        if (!group.label) {
                            return options;
                        }
                        const labelId = `${id}-group-${groupIndex}`;
                        return (
                            // biome-ignore lint/a11y/useSemanticElements: a fieldset can't be part of a listbox
                            <div
                                key={group.label}
                                role="group"
                                aria-labelledby={labelId}
                            >
                                <div id={labelId} className={styles.groupLabel}>
                                    {group.label}
                                </div>
                                {options}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className={styles.empty}>{emptyText}</div>
            )}
            {hint && <div className={styles.hint}>{hint}</div>}
        </div>
    );
}
