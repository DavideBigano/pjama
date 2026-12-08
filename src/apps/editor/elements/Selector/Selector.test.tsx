import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { Selector, type SelectorGroup } from './Selector';

const noop = () => {};

const groups: SelectorGroup[] = [
    {
        label: 'Tests',
        options: [
            { key: 'a', label: 'rejects empty names', onSelect: noop },
            { key: 'b', label: 'trims surrounding spaces', onSelect: noop },
        ],
    },
    {
        label: 'Reviews',
        options: [{ key: 'c', label: 'naming review', onSelect: noop }],
    },
];

describe('Selector', () => {
    test('selects the clicked option', async () => {
        const onSelect = vi.fn();
        const screen = await render(
            <Selector
                id="selector"
                groups={[
                    ...groups,
                    {
                        options: [
                            { key: 'd', label: 'schema review', onSelect },
                        ],
                    },
                ]}
                activeIndex={0}
                onActivate={noop}
                emptyText="Nothing found"
            />,
        );
        await screen.getByRole('option', { name: 'schema review' }).click();
        expect(onSelect).toHaveBeenCalled();
    });

    test('activates the option the mouse moves over', async () => {
        const onActivate = vi.fn();
        const screen = await render(
            <Selector
                id="selector"
                groups={groups}
                activeIndex={0}
                onActivate={onActivate}
                emptyText="Nothing found"
            />,
        );
        await screen.getByRole('option', { name: 'naming review' }).hover();
        expect(onActivate).toHaveBeenLastCalledWith(2);
    });
});
