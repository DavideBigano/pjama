import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { getShortId, IdPill } from './IdPill';

const id = '4f1c2a9e-0000-4000-8000-000000000010';

describe('getShortId', () => {
    test("keeps the UUID's first group", () => {
        expect(getShortId(id)).toBe('4f1c2a9e');
    });
});

describe('IdPill', () => {
    test('copies the full id when clicked', async () => {
        const writeText = vi
            .spyOn(navigator.clipboard, 'writeText')
            .mockResolvedValue();

        const screen = await render(<IdPill id={id} />);
        await screen.getByRole('button', { name: 'Copy id 4f1c2a9e' }).click();

        expect(writeText).toHaveBeenCalledWith(id);
    });

    test('visually confirms the copy', async () => {
        vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();

        const screen = await render(<IdPill id={id} />);
        await screen.getByRole('button', { name: 'Copy id 4f1c2a9e' }).click();

        await expect
            .element(screen.getByRole('status'))
            .toHaveTextContent('Copied: 4f1c2a9e');
    });

    test('shows the trimmed id again once the confirmation ends', async () => {
        vi.useFakeTimers();
        vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();

        const screen = await render(<IdPill id={id} />);
        await screen.getByRole('button', { name: 'Copy id 4f1c2a9e' }).click();
        await vi.advanceTimersByTimeAsync(1500);
        vi.useRealTimers();

        await expect.element(screen.getByText('4f1c2a9e')).toBeVisible();
    });

    test('tells when the copy failed', async () => {
        vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(
            new Error('denied'),
        );

        const screen = await render(<IdPill id={id} />);
        await screen.getByRole('button', { name: 'Copy id 4f1c2a9e' }).click();

        await expect
            .element(screen.getByRole('status'))
            .toHaveTextContent('Failed: 4f1c2a9e');
    });
});
