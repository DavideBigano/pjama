import type { ReactNode } from 'react';
import { describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { CategoryIcon, TestIcon } from '../../icons/icons';
import { Chip } from './Chip';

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

describe('Chip', () => {
    test('link hovered', async () => {
        const screen = await render(
            <Chip
                label="rejects empty names"
                icon={TestIcon}
                href="#/items/1"
                onRemove={() => {}}
            />,
            { wrapper: Frame },
        );
        await userEvent.hover(screen.getByRole('link'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('link-hovered');
    });

    test('remove button hovered', async () => {
        const screen = await render(
            <Chip
                label="rejects empty names"
                icon={TestIcon}
                href="#/items/1"
                onRemove={() => {}}
            />,
            { wrapper: Frame },
        );
        await userEvent.hover(screen.getByRole('button'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('remove-hovered');
    });

    test('link focused from the keyboard', async () => {
        const screen = await render(
            <Chip
                label="rejects empty names"
                icon={TestIcon}
                href="#/items/1"
                onRemove={() => {}}
            />,
            { wrapper: Frame },
        );
        await userEvent.keyboard('{Tab}');
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('link-focused');
    });

    test('remove button focused from the keyboard', async () => {
        const screen = await render(
            <Chip
                label="rejects empty names"
                icon={TestIcon}
                href="#/items/1"
                onRemove={() => {}}
            />,
            { wrapper: Frame },
        );
        await userEvent.keyboard('{Tab}{Tab}');
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('remove-focused');
    });

    test('long label', async () => {
        const screen = await render(
            <Chip
                label="rejects names made only of unicode whitespace characters"
                icon={TestIcon}
                href="#/items/1"
                onRemove={() => {}}
            />,
            { wrapper: Frame },
        );
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('long-label');
    });

    test('hovered without a link', async () => {
        const screen = await render(
            <Chip label="performance" icon={CategoryIcon} />,
            { wrapper: Frame },
        );
        await userEvent.hover(screen.getByText('performance'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('hovered-without-link');
    });
});
