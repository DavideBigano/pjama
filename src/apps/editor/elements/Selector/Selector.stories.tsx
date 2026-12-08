import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { AddIcon, CategoryIcon, ReviewIcon, TestIcon } from '../../icons/icons';
import { Selector, type SelectorGroup } from './Selector';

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
    component: Selector,
    args: {
        id: 'selector',
        groups: checks,
        activeIndex: 0,
        onActivate: fn(),
        emptyText: 'Nothing found',
    },
    decorators: [
        (Story) => (
            <div style={{ width: 360, padding: 16 }}>
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof Selector>;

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

export const ActiveFurtherDown: Story = { args: { activeIndex: 2 } };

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
        activeIndex: 3,
    },
};

export const WithHint: Story = { args: { hint: 'Esc to close' } };

export const Empty: Story = { args: { groups: [], hint: 'Esc to close' } };
