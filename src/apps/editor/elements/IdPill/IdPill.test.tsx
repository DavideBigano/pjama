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
        const copy = vi.fn(async () => {});
        const screen = await render(<IdPill id={id} copy={copy} />);
        await screen.getByRole('button', { name: 'Copy id 4f1c2a9e' }).click();
        expect(copy).toHaveBeenCalledWith(id);
    });

    test('confirms the copy', async () => {
        const screen = await render(<IdPill id={id} copy={async () => {}} />);
        await screen.getByRole('button', { name: 'Copy id 4f1c2a9e' }).click();
        await expect.element(screen.getByText('Copied')).toBeVisible();
    });

    test('shows the trimmed id again once the confirmation ends', async () => {
        vi.useFakeTimers();
        const screen = await render(<IdPill id={id} copy={async () => {}} />);
        await screen.getByRole('button', { name: 'Copy id 4f1c2a9e' }).click();
        await vi.advanceTimersByTimeAsync(1500);
        vi.useRealTimers();
        await expect.element(screen.getByText('4f1c2a9e')).toBeVisible();
    });

    test('tells when the copy failed', async () => {
        const screen = await render(
            <IdPill id={id} copy={() => Promise.reject(new Error('denied'))} />,
        );
        await screen.getByRole('button', { name: 'Copy id 4f1c2a9e' }).click();
        await expect.element(screen.getByText('Copy failed')).toBeVisible();
    });
});
