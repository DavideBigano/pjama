import type { ReactNode } from 'react';
import { describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { ItemChipList } from './ItemChipList';

/** A 240px frame on a card's surface; the screenshots capture it. */
function Frame({ children }: { children: ReactNode }) {
    return (
        <div
            data-testid="frame"
            style={{
                width: 240,
                padding: 16,
                background: 'var(--color-surface)',
            }}
        >
            {children}
        </div>
    );
}

const noop = () => {};

const noSearch = () => [];

describe('ItemChipList', () => {
    test('displays a fallback icon for types without one', async () => {
        const screen = await render(
            <ItemChipList
                items={[
                    {
                        id: '4f1c2a9e-0000-4000-8000-000000000003',
                        type: '@acme/threat',
                        name: 'session hijacking',
                    },
                ]}
                search={noSearch}
                onAdd={noop}
                onRemove={noop}
                placeholder="Search threats"
            />,
            { wrapper: Frame },
        );
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('generic-icon');
    });

    test('unnamed, hovered', async () => {
        const screen = await render(
            <ItemChipList
                items={[
                    {
                        id: '4f1c2a9e-0000-4000-8000-000000000002',
                        type: '@pjama/dependency',
                    },
                ]}
                search={noSearch}
                onAdd={noop}
                onRemove={noop}
                placeholder="Search dependencies"
            />,
            { wrapper: Frame },
        );
        await userEvent.hover(screen.getByRole('link'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('unnamed-hovered');
    });

    test('unnamed, with ellipses', async () => {
        const screen = await render(
            <ItemChipList
                items={[
                    {
                        id: '4f1c2a9e-0000-4000-8000-000000000004',
                        type: '@pjama/component-to-resource',
                    },
                ]}
                search={noSearch}
                onAdd={noop}
                onRemove={noop}
                placeholder="Search relations"
            />,
            { wrapper: Frame },
        );
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('unnamed-ellipses');
    });
});
