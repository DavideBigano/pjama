import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import {
    ChipList,
    excludeOptions,
    findOptionLabel,
    type SearchGroup,
} from './ChipList';

const tags: SearchGroup[] = [
    {
        options: [
            { key: 'security', label: 'security' },
            { key: 'validation', label: 'validation' },
        ],
    },
];

const search = () => tags;

/** Shows each tag as an entry keyed by itself. */
const toEntries = (...labels: string[]) =>
    labels.map((label) => ({ key: label, label }));

const noop = () => {};

describe('ChipList', () => {
    test('searches the typed text', async () => {
        const searchTags = vi.fn(search);
        const screen = await render(
            <ChipList
                entries={[]}
                placeholder="Search tags"
                search={searchTags}
                onAdd={noop}
                onRemove={noop}
            />,
        );
        await screen.getByText('None').click();
        await userEvent.keyboard('val');
        expect(searchTags).toHaveBeenLastCalledWith('val');
    });

    test('adds the clicked option at the end', async () => {
        const onAdd = vi.fn();
        const screen = await render(
            <ChipList
                entries={toEntries('performance')}
                placeholder="Search tags"
                search={search}
                onAdd={onAdd}
                onRemove={noop}
            />,
        );
        await screen.getByText('performance').click();
        await screen.getByRole('option', { name: 'validation' }).click();
        expect(onAdd).toHaveBeenCalledWith('validation');
    });

    test('adds the active option on Enter', async () => {
        const onAdd = vi.fn();
        const screen = await render(
            <ChipList
                entries={toEntries('performance', 'usability')}
                placeholder="Search tags"
                search={search}
                onAdd={onAdd}
                onRemove={noop}
            />,
        );
        await screen.getByText('performance').click();
        await userEvent.keyboard('{ArrowDown}{Enter}');
        expect(onAdd).toHaveBeenCalledWith('validation');
    });

    test('creates the searched text when no option is labelled with it', async () => {
        const onCreate = vi.fn();
        const screen = await render(
            <ChipList
                entries={[]}
                placeholder="Search tags"
                search={() => []}
                onAdd={noop}
                onCreate={onCreate}
                onRemove={noop}
            />,
        );
        await screen.getByText('None').click();
        await userEvent.keyboard('i18n{Enter}');
        expect(onCreate).toHaveBeenCalledWith('i18n');
    });

    test('highlights the last entry rather than removing it on Backspace', async () => {
        const onRemove = vi.fn();
        const screen = await render(
            <ChipList
                entries={toEntries('performance', 'usability')}
                placeholder="Search tags"
                search={search}
                onAdd={noop}
                onRemove={onRemove}
            />,
        );
        await screen.getByText('performance').click();
        await userEvent.keyboard('{Backspace}');
        expect(onRemove).not.toHaveBeenCalled();
    });

    test('removes the highlighted entry on Backspace', async () => {
        const onRemove = vi.fn();
        const screen = await render(
            <ChipList
                entries={toEntries('performance', 'usability')}
                placeholder="Search tags"
                search={search}
                onAdd={noop}
                onRemove={onRemove}
            />,
        );
        await screen.getByText('performance').click();
        await userEvent.keyboard('{Backspace}{Backspace}');
        expect(onRemove).toHaveBeenCalledWith('usability');
    });

    test('removes the highlighted entry on Delete', async () => {
        const onRemove = vi.fn();
        const screen = await render(
            <ChipList
                entries={toEntries('performance', 'usability')}
                placeholder="Search tags"
                search={search}
                onAdd={noop}
                onRemove={onRemove}
            />,
        );
        await screen.getByText('performance').click();
        await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{Delete}');
        expect(onRemove).toHaveBeenCalledWith('performance');
    });

    test('returns to the search field when typing', async () => {
        const onRemove = vi.fn();
        const screen = await render(
            <ChipList
                entries={toEntries('performance', 'usability')}
                placeholder="Search tags"
                search={search}
                onAdd={noop}
                onRemove={onRemove}
            />,
        );
        await screen.getByText('performance').click();
        await userEvent.keyboard('{ArrowLeft}v{Backspace}');
        expect(onRemove).not.toHaveBeenCalled();
    });

    test('adds the first option on Enter after ArrowDown leaves a highlighted entry', async () => {
        const onAdd = vi.fn();
        const screen = await render(
            <ChipList
                entries={toEntries('performance')}
                placeholder="Search tags"
                search={search}
                onAdd={onAdd}
                onRemove={noop}
            />,
        );
        await screen.getByText('performance').click();
        await userEvent.keyboard('{ArrowDown}{ArrowLeft}{ArrowDown}{Enter}');
        expect(onAdd).toHaveBeenCalledWith('security');
    });

    test('keeps the entries when Backspace erases searched text', async () => {
        const onRemove = vi.fn();
        const screen = await render(
            <ChipList
                entries={toEntries('performance')}
                placeholder="Search tags"
                search={search}
                onAdd={noop}
                onRemove={onRemove}
            />,
        );
        await screen.getByText('performance').click();
        await userEvent.keyboard('va{Backspace}');
        expect(onRemove).not.toHaveBeenCalled();
    });

    test('lets Tab reach its chips while idle', async () => {
        const screen = await render(
            <ChipList
                entries={[
                    { key: 'performance', label: 'performance', href: '#/' },
                ]}
                placeholder="Search tags"
                search={search}
                onAdd={noop}
                onRemove={noop}
            />,
        );
        await userEvent.tab();
        await userEvent.tab();
        await expect.element(screen.getByRole('link')).toHaveFocus();
    });

    test('skips its chips on Shift+Tab while editing', async () => {
        const screen = await render(
            <>
                <button type="button">before</button>
                <ChipList
                    entries={[
                        {
                            key: 'performance',
                            label: 'performance',
                            href: '#/',
                        },
                    ]}
                    placeholder="Search tags"
                    search={search}
                    onAdd={noop}
                    onRemove={noop}
                />
            </>,
        );
        await screen.getByText('performance').click();
        await userEvent.tab({ shift: true });
        await expect
            .element(screen.getByRole('button', { name: 'before' }))
            .toHaveFocus();
    });
});

const groups: SearchGroup[] = [
    {
        label: 'Tests',
        options: [
            { key: 'a', label: 'rejects empty names' },
            { key: 'b', label: 'trims surrounding spaces' },
        ],
    },
    { label: 'Reviews', options: [{ key: 'c', label: 'naming review' }] },
];

describe('excludeOptions', () => {
    test('leaves out the options with the keys', () => {
        expect(excludeOptions(groups, ['a'])[0].options).toEqual([
            { key: 'b', label: 'trims surrounding spaces' },
        ]);
    });

    test('leaves out the groups left without options', () => {
        expect(
            excludeOptions(groups, ['c']).map((group) => group.label),
        ).toEqual(['Tests']);
    });
});

describe('hasOptionLabelled', () => {
    test('returns true when an exact match is found, case insensitive', () => {
        expect(findOptionLabel('Naming Review', groups)).toBe(true);
    });

    test('returns false on partial matches', () => {
        expect(findOptionLabel('naming', groups)).toBe(false);
    });
});
