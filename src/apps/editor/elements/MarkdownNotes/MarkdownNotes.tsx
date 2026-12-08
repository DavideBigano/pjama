import {
    type ComponentProps,
    type KeyboardEvent,
    type MouseEvent,
    useRef,
    useState,
} from 'react';
import Markdown, { type ExtraProps } from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';
import { CodeBlock } from './CodeBlock';
import { findClickOffset } from './clickOffset';
import {
    applyEdit,
    getIndentEdit,
    getListEdit,
    getTaskToggleEdit,
} from './edits';
import styles from './MarkdownNotes.module.css';
import { rehypeSourceOffsets, remarkAsSourceText } from './markdownPlugins';

interface MarkdownNotesProps {
    value: string;
    onChange: (value: string) => void;
    /** Shown in place of empty notes. */
    placeholder?: string;
}

/**
 * Notes rendered as markdown until clicked, then edited as raw text.
 * Leaving the editor or Ctrl+Enter commits the edit, Escape drops it.
 */
export function MarkdownNotes({
    value,
    onChange,
    placeholder = 'Add notes…',
}: MarkdownNotesProps) {
    const [draft, setDraft] = useState<string | null>(null);
    // Where the caret goes once the editor opens: under the click when it can be found, else at the end
    const caretOffset = useRef<number | undefined>(undefined);

    const startEditing = (offset?: number) => {
        caretOffset.current = offset;
        setDraft(value);
    };

    const commit = () => {
        if (draft !== null && draft !== value) {
            onChange(draft);
        }
        setDraft(null);
    };

    const onEditorKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === 'Escape') {
            setDraft(null);
        }
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
            commit();
        } else if (event.key === 'Enter' && !event.shiftKey) {
            // Starts the next item of the list or quote mark
            // Ends the list if the current item is empty
            const editor = event.currentTarget;
            // prevents list continuation if some text is highlighted (still adds a new line)
            if (editor.selectionStart !== editor.selectionEnd) {
                return;
            }
            const edit = getListEdit(editor.value, editor.selectionStart);
            if (!edit) {
                return;
            }
            event.preventDefault();
            applyEdit(editor, edit);
            setDraft(editor.value);
        } else if (event.key === 'Tab') {
            // prevents the browser from unfocusing the editor
            event.preventDefault();
            const editor = event.currentTarget;
            // indenting logic
            const { edit, selection } = getIndentEdit(
                editor.value,
                editor.selectionStart,
                editor.selectionEnd,
                event.shiftKey,
            );
            if (editor.value.slice(edit.start, edit.end) !== edit.text) {
                applyEdit(editor, edit);
                setDraft(editor.value);
                editor.setSelectionRange(selection.start, selection.end);
            }
        }
    };

    const onRenderedClick = (event: MouseEvent) => {
        const target = event.target as HTMLElement;
        if (target.matches('input[type="checkbox"]')) {
            // Ticks or unticks the task of the checkbox clicked, without opening the editor
            const item = target.closest<HTMLElement>('li[data-source-start]');
            if (!item) {
                return;
            }
            const edit = getTaskToggleEdit(
                value,
                Number(item.dataset.sourceStart),
            );
            if (!edit) {
                return;
            }
            onChange(
                value.slice(0, edit.start) + edit.text + value.slice(edit.end),
            );
        } else if (!target.closest('button')) {
            startEditing(findClickOffset(event, value));
        }
    };

    const onRenderedKeyDown = (event: KeyboardEvent) => {
        if (event.target === event.currentTarget && event.key === 'Enter') {
            event.preventDefault();
            startEditing();
        }
    };

    if (draft !== null) {
        return (
            <textarea
                className={`${styles.notes} ${styles.editing}`}
                aria-label="Notes"
                value={draft}
                rows={Math.max(3, draft.split('\n').length)}
                // biome-ignore lint/a11y/noAutofocus: the editor replaces the notes the user just clicked
                autoFocus
                onFocus={(event) => {
                    const offset = caretOffset.current ?? draft.length;
                    event.target.setSelectionRange(offset, offset);
                }}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={onEditorKeyDown}
                onBlur={commit}
            />
        );
    }
    return (
        // biome-ignore lint/a11y/useSemanticElements: a button can't hold the links rendered from the markdown
        <div
            role="button"
            tabIndex={0}
            aria-label="Notes"
            className={styles.notes}
            onClick={onRenderedClick}
            onKeyDown={onRenderedKeyDown}
        >
            {value ? (
                <Markdown
                    remarkPlugins={[
                        remarkGfm,
                        remarkAsSourceText,
                        remarkBreaks,
                    ]}
                    rehypePlugins={[rehypeSourceOffsets, rehypeHighlight]}
                    components={{ pre: CodeBlock, input: TaskCheckbox }}
                >
                    {value}
                </Markdown>
            ) : (
                <span className={styles.placeholder}>{placeholder}</span>
            )}
        </div>
    );
}

/**
 * A task list item's checkbox, which react-markdown renders disabled: clicking it
 * toggles the task.
 */
function TaskCheckbox({
    node: _node,
    ...props
}: ComponentProps<'input'> & ExtraProps) {
    return (
        <input
            {...props}
            disabled={false}
            aria-label="Done"
            // The notes' click handler toggles the task in the markdown, which re-renders the box
            onChange={() => {}}
        />
    );
}
