import type { ReactNode } from 'react';
import { describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { MarkdownNotes } from './MarkdownNotes';

/** A 360px frame on a card's surface; the screenshots capture it. */
function Frame({ children }: { children: ReactNode }) {
    return (
        <div
            data-testid="frame"
            style={{
                width: 360,
                padding: 16,
                background: 'var(--color-surface)',
            }}
        >
            {children}
        </div>
    );
}

describe('MarkdownNotes', () => {
    test('hovered, with code', async () => {
        const screen = await render(
            <MarkdownNotes
                value={
                    'See `validateName`\n\n```\nconst name = input.trim();\n```'
                }
                onChange={() => {}}
            />,
            { wrapper: Frame },
        );
        await userEvent.hover(screen.getByText('validateName'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('hovered-with-code');
    });

    test('code block', async () => {
        const screen = await render(
            <MarkdownNotes
                value={
                    'Before\n\n```ts\nconst foo = 1;\nconst bar = foo + 1;\nconst aVeryLongNameThatOverflowsTheNotesWidth = bar;\n```\n\nAfter'
                }
                onChange={() => {}}
            />,
            { wrapper: Frame },
        );
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('code-block');
    });

    test('quote', async () => {
        const screen = await render(
            <MarkdownNotes
                value={
                    'Before\n\n> A quote that is long enough to wrap onto a second line.\n> A line break.\n>\n> And a second paragraph.\n\nAfter'
                }
                onChange={() => {}}
            />,
            { wrapper: Frame },
        );
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('quote');
    });

    test('task list', async () => {
        const screen = await render(
            <MarkdownNotes
                value={'- [x] Done\n- [ ] To do\n\n1. First\n2. Second'}
                onChange={() => {}}
            />,
            { wrapper: Frame },
        );
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('task-list');
    });

    test('table, shown as text', async () => {
        const screen = await render(
            <MarkdownNotes
                value={'| Name | Value |\n| --- | --- |\n| foo | 1 |'}
                onChange={() => {}}
            />,
            { wrapper: Frame },
        );
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('table-as-text');
    });

    test('code block without a language', async () => {
        const screen = await render(
            <MarkdownNotes
                value={'```\nplain text\n```'}
                onChange={() => {}}
            />,
            { wrapper: Frame },
        );
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('code-block-without-language');
    });

    test('headings and rule', async () => {
        const screen = await render(
            <MarkdownNotes
                value={
                    '# Heading 1\nText\n## Heading 2\nText\n### Heading 3\nText\n#### Heading 4\nText\n\n---\n\nAfter the rule'
                }
                onChange={() => {}}
            />,
            { wrapper: Frame },
        );
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('headings-and-rule');
    });

    test('links and images, shown as text', async () => {
        const screen = await render(
            <MarkdownNotes
                value={
                    'See [the docs](https://example.com), https://example.com and ![a logo](logo.png).\n\n[ref]: https://example.com'
                }
                onChange={() => {}}
            />,
            { wrapper: Frame },
        );
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('links-as-text');
    });
});
