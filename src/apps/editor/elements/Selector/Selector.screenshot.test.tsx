import { type ReactNode, useRef } from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { TestIcon } from '../../icons/icons';
import { Selector, type SelectorGroup } from './Selector';

/** A 280px frame on a card's surface; the screenshots capture it. */
function Frame({ children }: { children: ReactNode }) {
    return (
        <div
            data-testid="frame"
            style={{
                width: 280,
                padding: 16,
                background: 'var(--color-surface)',
            }}
        >
            {children}
        </div>
    );
}

/** The selector, with a field to drive it hidden off the frame. */
function SearchedSelector({ groups }: { groups: SelectorGroup[] }) {
    const field = useRef<HTMLInputElement>(null);
    return (
        <>
            <input
                ref={field}
                aria-label="Search"
                style={{ position: 'absolute', left: -9999 }}
            />
            <Selector
                id="selector"
                groups={groups}
                forInput={field}
                emptyText="Nothing found"
            />
        </>
    );
}

describe('Selector', () => {
    test('long label', async () => {
        const groups = [
            {
                options: [
                    {
                        key: 'a',
                        label: 'rejects names made only of surrounding spaces and tabs',
                        icon: TestIcon,
                        detail: '4f1c2a9e',
                        onSelect: () => {},
                    },
                ],
            },
        ];
        const screen = await render(<SearchedSelector groups={groups} />, {
            wrapper: Frame,
        });
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('long-label');
    });

    test('hovered option', async () => {
        const groups = [
            {
                options: ['a', 'b', 'c'].map((key) => ({
                    key,
                    label: `test ${key}`,
                    icon: TestIcon,
                    onSelect: () => {},
                })),
            },
        ];
        const screen = await render(<SearchedSelector groups={groups} />, {
            wrapper: Frame,
        });
        await screen.getByRole('option', { name: 'test c' }).hover();
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('hovered-option');
    });
});
