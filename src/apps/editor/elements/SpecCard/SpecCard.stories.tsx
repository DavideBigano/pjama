import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import { ActorIcon, DeleteIcon } from '../../icons/icons';
import { Chip } from '../Chip/Chip';
import { SpecCard } from './SpecCard';

const meta = {
    component: SpecCard,
    // Opening, closing and edits update the args, so they stick and show in the Controls panel
    render: function Render(args) {
        const [, updateArgs] = useArgs<typeof args>();
        return (
            <SpecCard
                {...args}
                onOpenChange={(open) => {
                    args.onOpenChange(open);
                    updateArgs({ open });
                }}
                onChange={(spec) => {
                    args.onChange(spec);
                    updateArgs({ spec });
                }}
            />
        );
    },
    args: {
        spec: {
            id: '4f1c2a9e-0000-4000-8000-000000000010',
            type: '@pjama/requirement',
            name: 'Names are required',
            description:
                'A component always has a non-empty name, trimmed of surrounding spaces.',
            notes: 'Applies to imported maps too.',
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
        search: () => [],
        onLink: fn(),
        onCreate: fn(),
        onUnlink: fn(),
        menuItems: [
            {
                label: 'Delete',
                icon: DeleteIcon,
                onSelect: () => {},
                tone: 'danger',
            },
        ],
    },
    decorators: [
        (Story) => (
            <div style={{ maxWidth: 560, padding: 16 }}>
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof SpecCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

export const Open: Story = { args: { open: true } };

export const Empty: Story = {
    args: {
        spec: {
            id: '4f1c2a9e-0000-4000-8000-000000000011',
            type: '@pjama/requirement',
        },
        checks: [],
        origins: [],
    },
};

export const OpenAndEmpty: Story = {
    args: { ...Empty.args, open: true },
};

export const WithExtras: Story = {
    args: {
        tags: [
            {
                icon: ActorIcon,
                label: 'actor: author',
                content: (
                    <>
                        actor: <strong>author</strong>
                    </>
                ),
            },
        ],
        fields: [
            {
                label: 'Actor',
                content: <Chip icon={ActorIcon} label="author" />,
            },
            {
                label: 'Preconditions',
                content: 'The requirement card is open.',
            },
        ],
    },
};

export const OpenWithExtras: Story = {
    args: { ...WithExtras.args, open: true },
};
