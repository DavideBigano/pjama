import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { MarkdownNotes } from './MarkdownNotes';

describe('MarkdownNotes', () => {
    test('edits the raw markdown when clicked', async () => {
        const screen = await render(
            <MarkdownNotes value="Some **bold** text" onChange={() => {}} />,
        );
        await screen.getByRole('button', { name: 'Notes' }).click();
        await expect
            .element(screen.getByRole('textbox', { name: 'Notes' }))
            .toHaveValue('Some **bold** text');
    });

    test('commits the edit when leaving the editor', async () => {
        const onChange = vi.fn();
        const screen = await render(
            <>
                <p>Elsewhere</p>
                <MarkdownNotes value="" onChange={onChange} />
            </>,
        );
        await screen.getByRole('button', { name: 'Notes' }).click();
        await userEvent.keyboard('- one');
        await screen.getByText('Elsewhere').click();
        expect(onChange).toHaveBeenCalledWith('- one');
    });

    test('commits the edit on Ctrl+Enter', async () => {
        const onChange = vi.fn();
        const screen = await render(
            <MarkdownNotes value="" onChange={onChange} />,
        );
        await screen.getByRole('button', { name: 'Notes' }).click();
        await userEvent.keyboard('one{Control>}{Enter}{/Control}');
        expect(onChange).toHaveBeenCalledWith('one');
    });

    test('drops the edit on Escape', async () => {
        const onChange = vi.fn();
        const screen = await render(
            <MarkdownNotes value="" onChange={onChange} />,
        );
        await screen.getByRole('button', { name: 'Notes' }).click();
        await userEvent.keyboard('one{Escape}');
        expect(onChange).not.toHaveBeenCalled();
    });

    test('puts the caret under the click', async () => {
        const screen = await render(
            <MarkdownNotes
                value={'First paragraph\n\nSecond paragraph'}
                onChange={() => {}}
            />,
        );
        await screen
            .getByText('Second paragraph')
            .click({ position: { x: 1, y: 5 } });
        await expect
            .poll(
                () =>
                    (
                        screen
                            .getByRole('textbox')
                            .element() as HTMLTextAreaElement
                    ).selectionStart,
            )
            .toBe(17);
    });

    test('puts the caret under the click in text repeated earlier', async () => {
        const screen = await render(
            <MarkdownNotes value="foo **foo**" onChange={() => {}} />,
        );
        await screen
            .getByText('foo', { exact: true })
            .last()
            .click({ position: { x: 1, y: 5 } });
        await expect
            .poll(
                () =>
                    (
                        screen
                            .getByRole('textbox')
                            .element() as HTMLTextAreaElement
                    ).selectionStart,
            )
            .toBe(6);
    });

    test('puts the caret at the end when opened from the keyboard', async () => {
        const screen = await render(
            <MarkdownNotes value="Some notes" onChange={() => {}} />,
        );
        screen.getByRole('button', { name: 'Notes' }).element().focus();
        await userEvent.keyboard('{Enter}');
        await expect
            .poll(
                () =>
                    (
                        screen
                            .getByRole('textbox')
                            .element() as HTMLTextAreaElement
                    ).selectionStart,
            )
            .toBe(10);
    });

    test('continues a list on Enter', async () => {
        const screen = await render(
            <MarkdownNotes value="- one" onChange={() => {}} />,
        );
        await screen.getByRole('button', { name: 'Notes' }).click();
        await userEvent.keyboard('{End}{Enter}two');
        await expect
            .element(screen.getByRole('textbox'))
            .toHaveValue('- one\n- two');
    });

    test('keeps a continued list in the undo history', async () => {
        const screen = await render(
            <MarkdownNotes value="- one" onChange={() => {}} />,
        );
        await screen.getByRole('button', { name: 'Notes' }).click();
        await userEvent.keyboard('{End}{Enter}{Control>}z{/Control}');
        await expect.element(screen.getByRole('textbox')).toHaveValue('- one');
    });

    test('indents on Tab instead of leaving the editor', async () => {
        const screen = await render(
            <MarkdownNotes value={'- one\n- two'} onChange={() => {}} />,
        );
        await screen.getByRole('button', { name: 'Notes' }).click();
        await userEvent.keyboard('{Tab}');
        await expect
            .element(screen.getByRole('textbox'))
            .toHaveValue('- one\n    - two');
    });

    test('outdents on Shift+Tab', async () => {
        const screen = await render(
            <MarkdownNotes value={'- one\n    - two'} onChange={() => {}} />,
        );
        await screen.getByRole('button', { name: 'Notes' }).click();
        await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
        await expect
            .element(screen.getByRole('textbox'))
            .toHaveValue('- one\n- two');
    });

    test('copies the code of a code block', async () => {
        const writeText = vi
            .spyOn(navigator.clipboard, 'writeText')
            .mockResolvedValue();
        const screen = await render(
            <MarkdownNotes
                value={'```ts\nconst foo = 1;\n```'}
                onChange={() => {}}
            />,
        );
        await screen.getByRole('button', { name: 'Copy code' }).click();
        expect(writeText).toHaveBeenCalledWith('const foo = 1;');
    });

    test('keeps showing the notes when a code block is copied', async () => {
        vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
        const screen = await render(
            <MarkdownNotes
                value={'```ts\nconst foo = 1;\n```'}
                onChange={() => {}}
            />,
        );
        await screen.getByRole('button', { name: 'Copy code' }).click();
        await expect
            .element(screen.getByRole('textbox'))
            .not.toBeInTheDocument();
    });

    test('ticks a task when its box is clicked', async () => {
        const onChange = vi.fn();
        const screen = await render(
            <MarkdownNotes
                value={'- [ ] one\n- [ ] two'}
                onChange={onChange}
            />,
        );
        await screen.getByRole('checkbox').last().click();
        expect(onChange).toHaveBeenCalledWith('- [ ] one\n- [x] two');
    });

    test('keeps showing the notes when a task box is clicked', async () => {
        const screen = await render(
            <MarkdownNotes value="- [ ] one" onChange={() => {}} />,
        );
        await screen.getByRole('checkbox').click();
        await expect
            .element(screen.getByRole('textbox'))
            .not.toBeInTheDocument();
    });
});
