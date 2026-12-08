import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef } from 'react';
import { fn, userEvent } from 'storybook/test';
import { AddIcon, CategoryIcon, ReviewIcon, TestIcon } from '../../icons/icons';
import { Selector, type SelectorGroup, type SelectorProps } from './Selector';

/** The selector under the field searching it, which drives it from the keyboard. */
function SearchedSelector(props: Omit<SelectorProps, 'forInput'>) {
    const field = useRef<HTMLInputElement>(null);
    return (
        <>
            <input
                ref={field}
                aria-label="Search"
                placeholder="Search…"
                style={{ width: '100%', marginBottom: 6 }}
            />
            <Selector {...props} forInput={field} />
        </>
    );
}

const checks: SelectorGroup[] = [
    {
        label: 'Tests',
        options: [
            {
                key: 'a',
                label: 'rejects empty names',
                icon: TestIcon,
                detail: '4f1c2a9e',
                onSelect: fn(),
            },
            {
                key: 'b',
                label: 'trims surrounding spaces',
                icon: TestIcon,
                detail: '7b20d1c3',
                onSelect: fn(),
            },
        ],
    },
    {
        label: 'Reviews',
        options: [
            {
                key: 'c',
                label: 'naming review',
                icon: ReviewIcon,
                detail: 'e5c07b88',
                onSelect: fn(),
            },
        ],
    },
];

const meta = {
    component: SearchedSelector,
    args: {
        id: 'selector',
        groups: checks,
        emptyText: 'Nothing found',
    },
    decorators: [
        (Story) => (
            <div style={{ width: 360, padding: 16 }}>
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof SearchedSelector>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Grouped: Story = {};

export const Ungrouped: Story = {
    args: {
        groups: [
            {
                options: ['performance', 'security', 'validation'].map(
                    (tag) => ({
                        key: tag,
                        label: tag,
                        icon: CategoryIcon,
                        onSelect: fn(),
                    }),
                ),
            },
        ],
    },
};

export const ActiveFurtherDown: Story = {
    play: async () => {
        await userEvent.tab();
        await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    },
};

export const AccentOption: Story = {
    args: {
        groups: [
            ...checks,
            {
                options: [
                    {
                        key: 'create',
                        label: 'Create “loads a map”',
                        content: (
                            <>
                                Create <strong>“loads a map”</strong>
                            </>
                        ),
                        icon: AddIcon,
                        tone: 'accent',
                        onSelect: fn(),
                    },
                ],
            },
        ],
    },
    play: async () => {
        await userEvent.tab();
        await userEvent.keyboard('{ArrowUp}');
    },
};

export const WithHint: Story = { args: { hint: 'Esc to close' } };

export const Empty: Story = { args: { groups: [], hint: 'Esc to close' } };
