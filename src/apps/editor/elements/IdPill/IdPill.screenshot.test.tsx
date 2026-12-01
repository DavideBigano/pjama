import type { ReactNode } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { IdPill } from './IdPill';

const id = '4f1c2a9e-0000-4000-8000-000000000010';

/** A small frame on a card's surface; the screenshots capture it. */
function Frame({ children }: { children: ReactNode }) {
    return (
        <div
            data-testid="frame"
            style={{
                display: 'flex',
                width: 120,
                padding: 16,
                background: 'var(--color-surface)',
            }}
        >
            {children}
        </div>
    );
}

describe('IdPill', () => {
    test('hovered', async () => {
        const screen = await render(<IdPill id={id} />, { wrapper: Frame });
        await userEvent.hover(screen.getByRole('button'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('hovered');
    });

    test('focused from the keyboard', async () => {
        const screen = await render(<IdPill id={id} />, { wrapper: Frame });
        await userEvent.keyboard('{Tab}');
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('focused');
    });

    test('copied', async () => {
        vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
        const screen = await render(<IdPill id={id} />, { wrapper: Frame });
        // Holds the feedback, which would otherwise end before the screenshot settles
        vi.useFakeTimers({ toFake: ['setTimeout'] });
        await screen.getByRole('button').click();
        await expect
            .element(screen.getByText('Copied', { exact: true }))
            .toBeVisible();
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('copied');
        vi.useRealTimers();
    });

    test('copy failed', async () => {
        vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(
            new Error('denied'),
        );
        const screen = await render(<IdPill id={id} />, { wrapper: Frame });
        // Holds the feedback, which would otherwise end before the screenshot settles
        vi.useFakeTimers({ toFake: ['setTimeout'] });
        await screen.getByRole('button').click();
        await expect
            .element(screen.getByText('Failed', { exact: true }))
            .toBeVisible();
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('copy-failed');
        vi.useRealTimers();
    });
});
