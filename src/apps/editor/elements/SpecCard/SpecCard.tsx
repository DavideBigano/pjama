import type { MouseEvent, ReactNode } from 'react';
import {
    CategoryIcon,
    EnforcedIcon,
    type Icon,
    UnenforcedIcon,
} from '../../icons/icons';
import type {
    Check,
    Derivation,
    Enforcement,
    Spec,
    SpecBase,
    Uuid,
} from '../../model/types';
import { Chip } from '../Chip/Chip';
import { IdPill } from '../IdPill/IdPill';
import { ItemChipList, type ItemGroup } from '../ItemChipList/ItemChipList';
import { MarkdownNotes } from '../MarkdownNotes/MarkdownNotes';
import { Menu, type MenuItem } from '../Menu/Menu';
import { TextField } from '../TextField/TextField';
import styles from './SpecCard.module.css';

/** A labelled field of an open spec card. */
export interface SpecCardField {
    label: string;
    content: ReactNode;
}

/** A tag of a closed spec card, shown as a chip. */
export interface SpecCardTag {
    icon: Icon;
    /** Names the tag, and shows in full on hover when cut short. */
    label: string;
    /** Replaces how the label is shown, e.g. with rich text. */
    content?: ReactNode;
}

/** The relationships a spec card links items through. */
export type LinkType = Enforcement['type'] | Derivation['type'];

export interface SpecCardProps<S extends SpecBase> {
    spec: S;
    /** The checks enforcing the spec. */
    checks: Check[];
    /** The specs the spec is derived from. */
    origins: Spec[];
    /** The categories used across the map, proposed while editing the category. */
    categories: string[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Called with the whole spec once one of its fields is edited. */
    onChange: (spec: S) => void;
    /** Finds the items that can be linked as checks or origins, grouped as they are to be listed. */
    search: (type: LinkType, query: string) => ItemGroup[];
    /** Asks to link the check or origin with the id. */
    onLink: (type: LinkType, id: Uuid) => void;
    /** Asks to create a check or origin with the name, and link it. */
    onCreate: (type: LinkType, name: string) => void;
    /** Asks to unlink the check or origin with the id. */
    onUnlink: (type: LinkType, id: Uuid) => void;
    menuItems: MenuItem[];
    /** Shown while closed, after the category and enforcement tags. */
    tags?: SpecCardTag[];
    /** Shown while open, in their order, in a group above the category and links. */
    fields?: SpecCardField[];
}

/** Clicks on these don't open or close the card. */
// A field's value counts as a whole: lists open, and pop over options, on clicks anywhere in it
const CONTROLS =
    'a, button, input, textarea, dd, [role="button"], [role="menu"]';

/**
 * A spec as a card: closed, it sums the spec up by name, description and tags,
 * its category and whether it is enforced first; open, it makes every field editable,
 * with the category, the checks enforcing it and the specs it is derived from last.
 * Clicking the card outside its controls opens and closes it.
 */
export function SpecCard<S extends SpecBase>({
    spec,
    checks,
    origins,
    categories,
    open,
    onOpenChange,
    onChange,
    search,
    onLink,
    onCreate,
    onUnlink,
    menuItems,
    tags = [],
    fields = [],
}: SpecCardProps<S>) {
    const name = spec.name || 'Unnamed';

    const allTags: SpecCardTag[] = [
        ...(spec.category
            ? [{ icon: CategoryIcon, label: spec.category }]
            : []),
        checks.length
            ? { icon: EnforcedIcon, label: `Enforced by ${checks.length}` }
            : { icon: UnenforcedIcon, label: 'not enforced' },
        ...tags,
    ];

    /** Binds the list's callbacks to the relationship it links items through. */
    const getListCallbacks = (type: LinkType) => ({
        search: (query: string) => search(type, query),
        onAdd: (id: Uuid) => onLink(type, id),
        onCreate: (itemName: string) => onCreate(type, itemName),
        onRemove: (id: Uuid) => onUnlink(type, id),
    });

    const linkFields: SpecCardField[] = [
        {
            label: 'Category',
            content: (
                <TextField
                    label="Category"
                    value={spec.category ?? ''}
                    onChange={(category) => onChange({ ...spec, category })}
                    placeholder="Add a category"
                    suggestions={categories}
                />
            ),
        },
        {
            label: 'Enforced by',
            content: (
                <ItemChipList
                    items={checks}
                    emptyText="Add checks"
                    placeholder="Search checks…"
                    {...getListCallbacks('@pjama/enforcement')}
                />
            ),
        },
        {
            label: 'Derived from',
            content: (
                <ItemChipList
                    items={origins}
                    emptyText="Add origins"
                    placeholder="Search origins…"
                    {...getListCallbacks('@pjama/derivation')}
                />
            ),
        },
    ];

    const toggleOnBareClick = (event: MouseEvent) => {
        if (!(event.target as HTMLElement).closest(CONTROLS)) {
            onOpenChange(!open);
        }
    };

    return (
        // biome-ignore lint/a11y/useKeyWithClickEvents: the name button opens and closes the card from the keyboard
        <article
            className={`${styles.card} ${open ? styles.open : ''}`}
            onClick={toggleOnBareClick}
        >
            <header className={styles.header}>
                {open ? (
                    <div className={styles.name}>
                        <TextField
                            value={spec.name ?? ''}
                            onChange={(value) =>
                                onChange({ ...spec, name: value })
                            }
                            label="Name"
                            placeholder="Add a name"
                        />
                    </div>
                ) : (
                    <button
                        type="button"
                        className={`${styles.name} ${styles.toggle} ${spec.name ? '' : styles.faint}`}
                        aria-expanded={false}
                        onClick={() => onOpenChange(true)}
                    >
                        {name}
                    </button>
                )}
                <IdPill id={spec.id} />
                <div className={styles.actions}>
                    <Menu label={`Actions for ${name}`} items={menuItems} />
                </div>
            </header>
            {open ? (
                <>
                    <TextField
                        value={spec.description ?? ''}
                        onChange={(value) =>
                            onChange({ ...spec, description: value })
                        }
                        label="Description"
                        placeholder="Add a description"
                        multiline
                    />
                    <h4 className={styles.heading}>Notes</h4>
                    <MarkdownNotes
                        value={spec.notes ?? ''}
                        onChange={(value) =>
                            onChange({ ...spec, notes: value })
                        }
                        placeholder="Add notes"
                    />
                    {fields.length > 0 && <FieldGroup fields={fields} />}
                    <FieldGroup fields={linkFields} />
                </>
            ) : (
                <>
                    <p
                        className={`${styles.description} ${spec.description ? '' : styles.faint}`}
                    >
                        {spec.description || 'No description'}
                    </p>
                    <div className={styles.tags}>
                        {allTags.map(({ icon, label, content }) => (
                            <Chip key={label} icon={icon} label={label}>
                                {content}
                            </Chip>
                        ))}
                    </div>
                </>
            )}
        </article>
    );
}

/** Fields of an open card, as a group set apart by a rule above it. */
function FieldGroup({ fields }: { fields: SpecCardField[] }) {
    return (
        <dl className={styles.fields}>
            {fields.map(({ label, content }) => (
                <div key={label} className={styles.field}>
                    <dt>{label}</dt>
                    <dd>{content}</dd>
                </div>
            ))}
        </dl>
    );
}
