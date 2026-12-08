import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ComponentProps, useState } from 'react';
import { userEvent } from 'storybook/test';
import { CategoryIcon } from '../../icons/icons';
import { ChipList } from './ChipList';

const used = ['performance', 'security', 'validation', 'usability'];

/** A list of plain text tags keeping its own entries, so the sandbox can add and remove them. */
function TagList({ initial }: { initial: string[] }) {
    const [tags, setTags] = useState(initial);
    const add = (tag: string) => setTags((current) => [...current, tag]);

    return (
        <ChipList
            entries={tags.map((tag) => ({
                key: tag,
                label: tag,
                icon: CategoryIcon,
            }))}
            placeholder="Search or type a tag…"
            search={(query) => [
                {
                    options: used
                        .filter((tag) =>
                            tag.includes(query.trim().toLowerCase()),
                        )
                        .map((tag) => ({
                            key: tag,
                            label: tag,
                            icon: CategoryIcon,
                        })),
                },
            ]}
            onAdd={add}
            onCreate={add}
            onRemove={(tag) =>
                setTags((current) => current.filter((entry) => entry !== tag))
            }
        />
    );
}

const meta = {
    component: TagList,
    args: { initial: ['performance', 'validation'] },
    decorators: [
        (Story) => (
            <div style={{ width: 360, padding: 16 }}>
                <Story />
            </div>
        ),
    ],
} satisfies Meta<ComponentProps<typeof TagList>>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Idle: Story = {};

export const Editing: Story = {
    // Enter on the focused list enters edit mode, like clicking it does
    play: async () => {
        await userEvent.tab();
        await userEvent.keyboard('{Enter}');
    },
};

export const Searching: Story = {
    play: async () => {
        await userEvent.tab();
        await userEvent.keyboard('{Enter}sec');
    },
};

export const OfferingToCreate: Story = {
    play: async () => {
        await userEvent.tab();
        await userEvent.keyboard('{Enter}i18n');
    },
};

export const HighlightingAnEntry: Story = {
    play: async () => {
        await userEvent.tab();
        await userEvent.keyboard('{Enter}{ArrowLeft}');
    },
};

export const Empty: Story = { args: { initial: [] } };
