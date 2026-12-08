import type { Meta, StoryObj } from '@storybook/react-vite';
import { spyOn } from 'storybook/test';
import { IdPill } from './IdPill';

const meta = {
    component: IdPill,
    args: { id: '4f1c2a9e-0000-4000-8000-000000000010' },
    decorators: [
        (Story) => (
            <div style={{ padding: 16 }}>
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof IdPill>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** The clipboard refuses every copy, to see the failure feedback. */
export const CopyFails: Story = {
    beforeEach() {
        const writeText = spyOn(
            navigator.clipboard,
            'writeText',
        ).mockRejectedValue(new Error('denied'));
        return () => writeText.mockRestore();
    },
};
