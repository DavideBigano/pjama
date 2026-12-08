import type { ReactNode } from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { TestIcon } from '../../icons/icons';
import { Selector } from './Selector';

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

describe('Selector', () => {
    test('long label', async () => {
        const screen = await render(
            <Selector
                id="selector"
                groups={[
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
                ]}
                activeIndex={-1}
                onActivate={() => {}}
                emptyText="Nothing found"
            />,
            { wrapper: Frame },
        );
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('long-label');
    });
});
