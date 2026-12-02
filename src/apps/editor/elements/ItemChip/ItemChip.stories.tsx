import type { Meta, StoryObj } from '@storybook/react-vite';
import { ItemChip } from './ItemChip';

const meta = {
    component: ItemChip,
    decorators: [
        (Story) => (
            <div style={{ padding: 16 }}>
                <Story />
            </div>
        ),
    ],
    args: {
        item: {
            id: '4f1c2a9e-0000-4000-8000-000000000001',
            type: '@pjama/test',
            name: 'rejects empty names',
        },
    },
} satisfies Meta<typeof ItemChip>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Removable: Story = {
    args: { onRemove: () => {} },
};

export const Unnamed: Story = {
    args: {
        item: {
            id: '4f1c2a9e-0000-4000-8000-000000000002',
            type: '@pjama/dependency',
        },
    },
};
