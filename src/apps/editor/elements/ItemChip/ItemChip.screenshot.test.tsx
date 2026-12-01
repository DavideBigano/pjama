import type { ReactNode } from 'react';
import { describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import type { Test } from '../../model/types';
import { ItemChip } from './ItemChip';

const check: Test = {
    id: '4f1c2a9e-0000-4000-8000-000000000001',
    type: '@pjama/test',
    name: 'rejects empty names',
};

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

describe('ItemChip', () => {
    test('link hovered', async () => {
        const screen = await render(
            <ItemChip item={check} onRemove={() => {}} />,
            { wrapper: Frame },
        );
        await userEvent.hover(screen.getByRole('link'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('link-hovered');
    });

    test('remove button hovered', async () => {
        const screen = await render(
            <ItemChip item={check} onRemove={() => {}} />,
            { wrapper: Frame },
        );
        await userEvent.hover(screen.getByRole('button'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('remove-hovered');
    });

    test('link focused from the keyboard', async () => {
        const screen = await render(
            <ItemChip item={check} onRemove={() => {}} />,
            { wrapper: Frame },
        );
        await userEvent.keyboard('{Tab}');
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('link-focused');
    });

    test('remove button focused from the keyboard', async () => {
        const screen = await render(
            <ItemChip item={check} onRemove={() => {}} />,
            { wrapper: Frame },
        );
        await userEvent.keyboard('{Tab}{Tab}');
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('remove-focused');
    });

    test('long name', async () => {
        const screen = await render(
            <ItemChip
                item={{
                    ...check,
                    name: 'rejects names made only of unicode whitespace characters',
                }}
                onRemove={() => {}}
            />,
            { wrapper: Frame },
        );
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('long-name');
    });

    test('type without its own icon', async () => {
        const screen = await render(
            <ItemChip
                item={{
                    id: '4f1c2a9e-0000-4000-8000-000000000003',
                    type: '@acme/threat',
                    name: 'session hijacking',
                }}
            />,
            { wrapper: Frame },
        );
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('generic-icon');
    });
});
