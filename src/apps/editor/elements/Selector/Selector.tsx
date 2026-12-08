import { type ReactNode, type RefObject, useEffect, useState } from 'react';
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

export interface SelectorProps {
    /** Ids the listbox and, suffixed with their index, its options. */
    id: string;
    /** The options to list, grouped. */
    groups: SelectorGroup[];
    /** The field searching, needed to set its aria-activedescendant. */
    forInput: RefObject<HTMLInputElement | null>;
    /** Shown when there is no option. */
    emptyText: string;
    /** Shown in a bar under the options, e.g. a keyboard tip. */
    hint?: string;
}

/**
 * The options of a search, grouped, as a listbox driven by the field searching.
 * One option is active at a time, the first one whenever the options change:
 * ↑ and ↓ in the field, or the mouse moving over an option, make another one
 * active, and Enter in the field selects it.
 */
export function Selector({
    id,
    groups,
    forInput,
    emptyText,
    hint,
}: SelectorProps) {
    const options = groups.flatMap((group) => group.options);
    // The active index holds for the options it was set among, then restarts at the first
    const optionKeys = options.map((option) => option.key).join('\n');
    const [active, setActive] = useState({ optionKeys, index: 0 });
    const activeIndex = active.optionKeys === optionKeys ? active.index : 0;
    const activeId = options.length ? `${id}-${activeIndex}` : undefined;

    const activate = (index: number) => {
        if (index !== activeIndex) {
            setActive({ optionKeys, index });
        }
    };

    // Re-attached on each render, so that it acts on the current options
    useEffect(() => {
        const input = forInput.current;
        const onKeyDown = (event: KeyboardEvent) => {
            const count = options.length;
            if (!count) {
                return;
            }
            switch (event.key) {
                case 'ArrowDown':
                    activate((activeIndex + 1) % count);
                    break;
                case 'ArrowUp':
                    activate((activeIndex - 1 + count) % count);
                    break;
                case 'Enter':
                    options[activeIndex].onSelect();
                    break;
                default:
                    return;
            }
            event.preventDefault();
        };
        input?.addEventListener('keydown', onKeyDown);
        return () => input?.removeEventListener('keydown', onKeyDown);
    });

    useEffect(() => {
        const input = forInput.current;
        if (!input || !activeId) {
            return;
        }
        input.setAttribute('aria-activedescendant', activeId);
        return () => input.removeAttribute('aria-activedescendant');
    }, [forInput, activeId]);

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
                onMouseMove={() => activate(optionIndex)}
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
            {options.length ? (
                <div id={id} role="listbox" className={styles.options}>
                    {groups.flatMap((group, groupIndex) => {
                        const groupOptions = group.options.map(renderOption);
                        if (!group.label) {
                            return groupOptions;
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
                                {groupOptions}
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
