import { useRef } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Selector, type SelectorGroup } from './Selector';

const noop = () => {};

/** Groups whose options call @param onSelect with their key. */
function getGroups(onSelect: (key: string) => void = noop): SelectorGroup[] {
    return [
        {
            label: 'Tests',
            options: ['a', 'b'].map((key) => ({
                key,
                label: `test ${key}`,
                onSelect: () => onSelect(key),
            })),
        },
        {
            label: 'Reviews',
            options: [
                { key: 'c', label: 'review c', onSelect: () => onSelect('c') },
            ],
        },
    ];
}

/** The selector under the field searching it. */
function SearchedSelector({ groups }: { groups: SelectorGroup[] }) {
    const field = useRef<HTMLInputElement>(null);
    return (
        <>
            <input ref={field} aria-label="Search" />
            <Selector
                id="selector"
                groups={groups}
                forInput={field}
                emptyText="Nothing found"
            />
        </>
    );
}

describe('Selector', () => {
    test('selects the clicked option', async () => {
        const onSelect = vi.fn();
        const screen = await render(
            <SearchedSelector groups={getGroups(onSelect)} />,
        );
        await screen.getByRole('option', { name: 'review c' }).click();
        expect(onSelect).toHaveBeenCalledWith('c');
    });

    test('selects the first option on Enter in the field', async () => {
        const onSelect = vi.fn();
        const screen = await render(
            <SearchedSelector groups={getGroups(onSelect)} />,
        );
        await screen.getByRole('textbox', { name: 'Search' }).click();
        await userEvent.keyboard('{Enter}');
        expect(onSelect).toHaveBeenCalledWith('a');
    });

    test('moves to the next option on ArrowDown, across groups', async () => {
        const onSelect = vi.fn();
        const screen = await render(
            <SearchedSelector groups={getGroups(onSelect)} />,
        );
        await screen.getByRole('textbox', { name: 'Search' }).click();
        await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
        expect(onSelect).toHaveBeenCalledWith('c');
    });

    test('wraps from the first option to the last on ArrowUp', async () => {
        const onSelect = vi.fn();
        const screen = await render(
            <SearchedSelector groups={getGroups(onSelect)} />,
        );
        await screen.getByRole('textbox', { name: 'Search' }).click();
        await userEvent.keyboard('{ArrowUp}{Enter}');
        expect(onSelect).toHaveBeenCalledWith('c');
    });

    test('wraps from the last option to the first on ArrowDown', async () => {
        const onSelect = vi.fn();
        const screen = await render(
            <SearchedSelector groups={getGroups(onSelect)} />,
        );
        await screen.getByRole('textbox', { name: 'Search' }).click();
        await userEvent.keyboard('{ArrowUp}{ArrowDown}{Enter}');
        expect(onSelect).toHaveBeenCalledWith('a');
    });

    test('makes the option the mouse moves over the active one', async () => {
        const onSelect = vi.fn();
        const screen = await render(
            <SearchedSelector groups={getGroups(onSelect)} />,
        );
        await screen.getByRole('option', { name: 'test b' }).hover();
        await screen.getByRole('textbox', { name: 'Search' }).click();
        await userEvent.keyboard('{Enter}');
        expect(onSelect).toHaveBeenCalledWith('b');
    });

    test('restarts from the first option when the options change', async () => {
        const onSelect = vi.fn();
        const screen = await render(
            <SearchedSelector groups={getGroups(onSelect)} />,
        );
        await screen.getByRole('textbox', { name: 'Search' }).click();
        await userEvent.keyboard('{ArrowDown}');
        await screen.rerender(
            <SearchedSelector groups={getGroups(onSelect).slice(1)} />,
        );
        await userEvent.keyboard('{Enter}');
        expect(onSelect).toHaveBeenCalledWith('c');
    });

    test("points the field's active descendant at the active option", async () => {
        const screen = await render(<SearchedSelector groups={getGroups()} />);
        const field = screen.getByRole('textbox', { name: 'Search' });
        await field.click();
        await userEvent.keyboard('{ArrowDown}');
        await expect
            .element(field)
            .toHaveAttribute('aria-activedescendant', 'selector-1');
    });

    test("leaves the field's active descendant unset when there is no option", async () => {
        const screen = await render(<SearchedSelector groups={[]} />);
        await expect
            .element(screen.getByRole('textbox', { name: 'Search' }))
            .not.toHaveAttribute('aria-activedescendant');
    });
});
