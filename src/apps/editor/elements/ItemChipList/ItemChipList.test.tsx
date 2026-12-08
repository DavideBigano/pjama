import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import type { Test } from '../../model/types';
import { getTypeLabel, ItemChipList } from './ItemChipList';

const check: Test = {
    id: '4f1c2a9e-0000-4000-8000-000000000001',
    type: '@pjama/test',
    name: 'rejects empty names',
};

const found: Test = {
    id: '7b20d1c3-0000-4000-8000-000000000002',
    type: '@pjama/test',
    name: 'trims surrounding spaces',
};

describe('ItemChipList', () => {
    test('links each item to its page', async () => {
        const screen = await render(
            <ItemChipList
                items={[check]}
                search={() => [{ items: [] }]}
                onAdd={() => {}}
                onRemove={() => {}}
                placeholder="Search checks"
            />,
        );
        await expect
            .element(screen.getByRole('link'))
            .toHaveAttribute('href', `#/items/${check.id}`);
    });

    test('adds the picked item by its id', async () => {
        const onAdd = vi.fn();
        const screen = await render(
            <ItemChipList
                items={[]}
                search={() => [{ items: [found] }]}
                onAdd={onAdd}
                onRemove={() => {}}
                placeholder="Search checks"
            />,
        );
        await screen.getByText('None').click();
        await userEvent.keyboard('{Enter}');
        expect(onAdd).toHaveBeenCalledWith(found.id);
    });

    test('removes an item by its id', async () => {
        const onRemove = vi.fn();
        const screen = await render(
            <ItemChipList
                items={[check]}
                search={() => [{ items: [] }]}
                onAdd={() => {}}
                onRemove={onRemove}
                placeholder="Search checks"
            />,
        );
        await screen.getByText('rejects empty names').click();
        await screen
            .getByRole('button', { name: 'Remove rejects empty names' })
            .click();
        expect(onRemove).toHaveBeenCalledWith(check.id);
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
