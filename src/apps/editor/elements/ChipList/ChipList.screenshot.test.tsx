import { type ReactNode, useState } from 'react';
import { describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { CategoryIcon } from '../../icons/icons';
import { ChipList, type SearchGroup } from './ChipList';

/** A 360px frame on a card's surface, tall enough for the selector; the screenshots capture it. */
function Frame({ children }: { children: ReactNode }) {
    return (
        <div
            data-testid="frame"
            style={{
                width: 360,
                minHeight: 200,
                padding: 16,
                background: 'var(--color-surface)',
            }}
        >
            {children}
        </div>
    );
}

const tags: SearchGroup[] = [
    {
        options: [
            { key: 'security', label: 'security', icon: CategoryIcon },
            { key: 'validation', label: 'validation', icon: CategoryIcon },
        ],
    },
];

const noop = () => {};

/** An empty list of tags, offering the tags above. */
function EmptyTagList() {
    return (
        <ChipList
            entries={[]}
            placeholder="Search tags"
            search={() => tags}
            onAdd={noop}
            onRemove={noop}
        />
    );
}

/** A list of tags keeping its own entries, offering security. */
function TagList({
    initial,
    closeOnSelect,
}: {
    initial: string[];
    closeOnSelect?: boolean;
}) {
    const [tags, setTags] = useState(initial);

    return (
        <ChipList
            entries={tags.map((tag) => ({
                key: tag,
                label: tag,
                icon: CategoryIcon,
            }))}
            placeholder="Search tags"
            search={() => [
                {
                    options: [
                        {
                            key: 'security',
                            label: 'security',
                            icon: CategoryIcon,
                        },
                    ],
                },
            ]}
            onAdd={(tag) => setTags((current) => [...current, tag])}
            onCreate={(tag) => setTags((current) => [...current, tag])}
            onRemove={(tag) =>
                setTags((current) => current.filter((entry) => entry !== tag))
            }
            closeOnSelect={closeOnSelect}
        />
    );
}

const threeTags = ['performance', 'validation', 'usability'];

describe('ChipList', () => {
    test('closed on select', async () => {
        const screen = await render(
            <TagList initial={['performance']} closeOnSelect />,
            {
                wrapper: Frame,
            },
        );
        await screen.getByText('performance').click();
        await userEvent.keyboard('{Enter}');
        await userEvent.unhover(screen.getByText('performance'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('closed-on-select');
    });

    test('lets its entries show their remove buttons while editing', async () => {
        const screen = await render(<TagList initial={['performance']} />, {
            wrapper: Frame,
        });
        await screen.getByText('performance').click();
        await userEvent.unhover(screen.getByText('performance'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('entries-while-editing');
    });

    test('stays idle when it only takes focus', async () => {
        const screen = await render(<EmptyTagList />, { wrapper: Frame });
        await userEvent.tab();
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('focused');
    });

    test('enters edit mode when clicked', async () => {
        const screen = await render(<EmptyTagList />, { wrapper: Frame });
        await screen.getByText('None').click();
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('editing-after-click');
    });

    test('enters edit mode on Enter while focused', async () => {
        const screen = await render(<EmptyTagList />, { wrapper: Frame });
        await userEvent.tab();
        await userEvent.keyboard('{Enter}');
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('editing-after-enter');
    });

    test('leaves edit mode on Escape', async () => {
        const screen = await render(<EmptyTagList />, { wrapper: Frame });
        await screen.getByText('None').click();
        await userEvent.keyboard('{Escape}');
        await userEvent.unhover(screen.getByText('None'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('left-on-escape');
    });

    test('leaves edit mode when the focus moves out', async () => {
        const screen = await render(
            <>
                <EmptyTagList />
                <button type="button">elsewhere</button>
            </>,
            { wrapper: Frame },
        );
        await screen.getByText('None').click();
        await userEvent.tab();
        await userEvent.unhover(screen.getByText('None'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('left-on-focus-out');
    });

    test('leaves edit mode when clicking elsewhere', async () => {
        const screen = await render(
            <>
                <p>Elsewhere</p>
                <EmptyTagList />
            </>,
            { wrapper: Frame },
        );
        await screen.getByText('None').click();
        await screen.getByText('Elsewhere').click();
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('left-on-outside-click');
    });

    test('highlights the entries with the side arrows', async () => {
        const screen = await render(<TagList initial={threeTags} />, {
            wrapper: Frame,
        });
        await screen.getByText('usability').click();
        await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
        await userEvent.unhover(screen.getByText('performance'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('entry-highlighted');
    });

    test('highlights the previous entry after removing the highlighted one on Backspace', async () => {
        const screen = await render(<TagList initial={threeTags} />, {
            wrapper: Frame,
        });
        await screen.getByText('usability').click();
        await userEvent.keyboard('{ArrowLeft}{Backspace}');
        await userEvent.unhover(screen.getByText('performance'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('highlighted-after-backspace');
    });

    test('highlights the next entry after removing the highlighted one on Delete', async () => {
        const screen = await render(<TagList initial={threeTags} />, {
            wrapper: Frame,
        });
        await screen.getByText('usability').click();
        await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{Delete}');
        await userEvent.unhover(screen.getByText('performance'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('highlighted-after-delete');
    });

    test('returns to the search field past the last entry', async () => {
        const screen = await render(<TagList initial={threeTags} />, {
            wrapper: Frame,
        });
        await screen.getByText('usability').click();
        await userEvent.keyboard('{ArrowLeft}{ArrowRight}');
        await userEvent.unhover(screen.getByText('performance'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('field-past-last');
    });

    test('highlights the clicked entry', async () => {
        const screen = await render(<TagList initial={threeTags} />, {
            wrapper: Frame,
        });
        await screen.getByText('usability').click();
        await screen.getByText('validation').click();
        await userEvent.unhover(screen.getByText('validation'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('entry-highlighted-on-click');
    });

    test('stays in edit mode after a pick by default', async () => {
        const screen = await render(<TagList initial={['performance']} />, {
            wrapper: Frame,
        });
        await screen.getByText('performance').click();
        await userEvent.keyboard('{Enter}');
        await userEvent.unhover(screen.getByText('performance'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('editing-after-pick');
    });

    test('offers no creation for a blank search', async () => {
        const screen = await render(<TagList initial={['performance']} />, {
            wrapper: Frame,
        });
        await screen.getByText('performance').click();
        await userEvent.keyboard('  ');
        await userEvent.unhover(screen.getByText('performance'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('no-creation-for-blank-search');
    });

    test('offers no creation of a label already found, whatever its case', async () => {
        const screen = await render(<TagList initial={['security']} />, {
            wrapper: Frame,
        });
        await screen.getByText('security').click();
        await userEvent.keyboard('Security');
        await userEvent.unhover(screen.getByText('security'));
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('no-creation-of-found-label');
    });

    test('activates the hovered option', async () => {
        const screen = await render(<EmptyTagList />, { wrapper: Frame });
        await screen.getByText('None').click();
        await screen.getByRole('option', { name: 'validation' }).hover();
        await expect
            .element(screen.getByTestId('frame'))
            .toMatchScreenshot('hovered-option');
    });
});
