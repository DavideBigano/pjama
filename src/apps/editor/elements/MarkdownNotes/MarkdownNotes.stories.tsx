import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import { MarkdownNotes } from './MarkdownNotes';

const meta = {
    component: MarkdownNotes,
    decorators: [
        (Story) => (
            <div style={{ maxWidth: 560, padding: 16 }}>
                <Story />
            </div>
        ),
    ],
    // Committed edits update the value arg, so they stick and show in the Controls panel
    render: function Render(args) {
        const [, updateArgs] = useArgs<typeof args>();
        return (
            <MarkdownNotes
                {...args}
                onChange={(value) => {
                    args.onChange(value);
                    updateArgs({ value });
                }}
            />
        );
    },
    args: {
        value: 'Names are trimmed **before** the check.\n\n- See `validateName`\n- [ ] Check unicode names',
        onChange: fn(),
    },
} satisfies Meta<typeof MarkdownNotes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WithNotes: Story = {};

export const Empty: Story = { args: { value: '' } };
