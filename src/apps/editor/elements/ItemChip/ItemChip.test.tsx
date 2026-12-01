import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import type { Test } from '../../model/types';
import { getTypeLabel, ItemChip } from './ItemChip';

const check: Test = {
    id: '4f1c2a9e-0000-4000-8000-000000000001',
    type: '@pjama/test',
    name: 'rejects empty names',
};

describe('ItemChip', () => {
    test("links to the item's page", async () => {
        const screen = await render(<ItemChip item={check} />);
        await expect
            .element(screen.getByRole('link'))
            .toHaveAttribute('href', `#/items/${check.id}`);
    });

    test('calls onRemove with the item when its remove button is clicked', async () => {
        const onRemove = vi.fn();
        const screen = await render(
            <ItemChip item={check} onRemove={onRemove} />,
        );
        await screen
            .getByRole('button', { name: 'Remove rejects empty names' })
            .click();
        expect(onRemove).toHaveBeenCalledWith(check);
    });

    test('has no remove button without onRemove', async () => {
        const screen = await render(<ItemChip item={check} />);
        await expect
            .element(screen.getByRole('button'))
            .not.toBeInTheDocument();
    });
});

describe('getTypeLabel', () => {
    test.each([
        ['@pjama/test', 'Test'],
        ['@pjama/use-case', 'Use case'],
        ['@pjama/spec-to-component', 'Spec to component'],
        ['@acme/threat-model-entry', 'Threat model entry'],
        ['bare-type', 'Bare type'],
    ])('reads %s as %s', (type, label) => {
        expect(getTypeLabel(type)).toBe(label);
    });
});
