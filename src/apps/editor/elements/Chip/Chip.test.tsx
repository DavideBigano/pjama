import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Chip } from './Chip';

describe('Chip', () => {
    test('links to its href', async () => {
        const screen = await render(
            <Chip label="rejects empty names" href="#/items/1" />,
        );
        await expect
            .element(screen.getByRole('link'))
            .toHaveAttribute('href', '#/items/1');
    });

    test('is not a link without an href', async () => {
        const screen = await render(<Chip label="performance" />);
        await expect.element(screen.getByRole('link')).not.toBeInTheDocument();
    });

    test('calls onRemove when its remove button is clicked', async () => {
        const onRemove = vi.fn();
        const screen = await render(
            <Chip label="rejects empty names" onRemove={onRemove} />,
        );
        await screen
            .getByRole('button', { name: 'Remove rejects empty names' })
            .click();
        expect(onRemove).toHaveBeenCalled();
    });

    test('has no remove button without onRemove', async () => {
        const screen = await render(<Chip label="rejects empty names" />);
        await expect
            .element(screen.getByRole('button'))
            .not.toBeInTheDocument();
    });

    test('is reached by Tab by default', async () => {
        const screen = await render(
            <Chip label="rejects empty names" href="#/items/1" />,
        );
        await userEvent.tab();
        await expect.element(screen.getByRole('link')).toHaveFocus();
    });

    test('keeps its link and remove button out of the Tab order with tabIndex -1', async () => {
        const screen = await render(
            <>
                <Chip
                    label="rejects empty names"
                    href="#/items/1"
                    onRemove={() => {}}
                    tabIndex={-1}
                />
                <button type="button">after</button>
            </>,
        );
        await userEvent.tab();
        await expect
            .element(screen.getByRole('button', { name: 'after' }))
            .toHaveFocus();
    });
});
