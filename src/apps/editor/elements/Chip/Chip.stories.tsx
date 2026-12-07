import type { Meta, StoryObj } from '@storybook/react-vite';
import { CategoryIcon } from '../../icons/icons';
import { Chip } from './Chip';

const meta = {
    component: Chip,
    decorators: [
        (Story) => (
            <div style={{ padding: 16 }}>
                <Story />
            </div>
        ),
    ],
    args: { label: 'performance' },
} satisfies Meta<typeof Chip>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Plain: Story = {};

export const WithIcon: Story = { args: { icon: CategoryIcon } };

export const Link: Story = { args: { icon: CategoryIcon, href: '#/' } };

export const Removable: Story = {
    args: { icon: CategoryIcon, onRemove: () => {} },
};

export const Highlighted: Story = {
    args: { icon: CategoryIcon, onRemove: () => {}, highlighted: true },
};
