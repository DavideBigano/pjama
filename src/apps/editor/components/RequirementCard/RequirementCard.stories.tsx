import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import { RequirementCard } from './RequirementCard';

const requirementId = '4f1c2a9e-0000-4000-8000-000000000010';

const meta = {
    component: RequirementCard,
    // Opening, closing and edits update the args, so they stick and show in the Controls panel
    render: function Render(args) {
        const [, updateArgs] = useArgs<typeof args>();
        return (
            <RequirementCard
                {...args}
                onOpenChange={(open) => {
                    args.onOpenChange(open);
                    updateArgs({ open });
                }}
                onChange={(requirement) => {
                    args.onChange(requirement);
                    updateArgs({ requirement });
                }}
            />
        );
    },
    args: {
        requirement: {
            id: requirementId,
            type: '@pjama/requirement',
            name: 'Names are required',
            description:
                'A component always has a non-empty name, trimmed of surrounding spaces.',
            notes: 'Applies to imported maps too. See `validateName`.',
            category: 'validation',
        },
        checks: [
            {
                id: '4f1c2a9e-0000-4000-8000-000000000020',
                type: '@pjama/test',
                name: 'rejects empty names',
            },
            {
                id: '4f1c2a9e-0000-4000-8000-000000000021',
                type: '@pjama/review',
                name: 'naming review',
            },
        ],
        origins: [
            {
                id: '4f1c2a9e-0000-4000-8000-000000000040',
                type: '@pjama/requirement',
                name: 'Items are identifiable',
            },
        ],
        categories: ['validation', 'performance'],
        open: false,
        onOpenChange: fn(),
        onChange: fn(),
        search: () => [
            {
                label: 'Tests',
                items: [
                    {
                        id: '4f1c2a9e-0000-4000-8000-000000000022',
                        type: '@pjama/test',
                        name: 'trims surrounding spaces',
                    },
                ],
            },
        ],
        onLink: () => {},
        onCreate: () => {},
        onUnlink: () => {},
        onDelete: () => {},
    },
    decorators: [
        (Story) => (
            <div style={{ maxWidth: 560, padding: 16 }}>
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof RequirementCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

export const Open: Story = { args: { open: true } };

export const NotEnforced: Story = {
    args: {
        requirement: {
            id: requirementId,
            type: '@pjama/requirement',
            name: 'Names are required',
        },
        checks: [],
        origins: [],
    },
};

export const OpenAndEmpty: Story = {
    args: { ...NotEnforced.args, open: true },
};
