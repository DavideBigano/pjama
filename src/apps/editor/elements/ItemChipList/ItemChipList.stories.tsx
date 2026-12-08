import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ComponentProps, useState } from 'react';
import { userEvent } from 'storybook/test';
import type { Check } from '../../model/types';
import { ItemChipList, type ItemGroup } from './ItemChipList';

const checks: (Check & { name: string })[] = [
    {
        id: '4f1c2a9e-0000-4000-8000-000000000001',
        type: '@pjama/test',
        name: 'rejects empty names',
    },
    {
        id: '7b20d1c3-0000-4000-8000-000000000002',
        type: '@pjama/test',
        name: 'trims surrounding spaces',
    },
    {
        id: '9a4e7f10-0000-4000-8000-000000000003',
        type: '@pjama/test',
        name: 'rejects duplicate ids',
    },
    {
        id: 'e5c07b88-0000-4000-8000-000000000004',
        type: '@pjama/review',
        name: 'naming review',
    },
    {
        id: '13ab9c67-0000-4000-8000-000000000005',
        type: '@pjama/review',
        name: 'accessibility review',
    },
];

/** Finds the checks named with the query, grouped by type. */
function searchChecks(query: string): ItemGroup[] {
    const found = checks.filter((check) =>
        check.name.toLowerCase().includes(query.trim().toLowerCase()),
    );
    return [
        { label: 'Tests', type: '@pjama/test' },
        { label: 'Reviews', type: '@pjama/review' },
    ].map(({ label, type }) => ({
        label,
        items: found.filter((check) => check.type === type),
    }));
}

/** A list of checks keeping its own items, so the sandbox can add and remove them. */
function CheckList({ initial }: { initial: Check[] }) {
    const [items, setItems] = useState(initial);
    const add = (item: Check) => setItems((current) => [...current, item]);

    return (
        <ItemChipList
            items={items}
            search={searchChecks}
            onAdd={(id) => {
                const check = checks.find((candidate) => candidate.id === id);
                if (check) {
                    add(check);
                }
            }}
            onCreate={(name) =>
                add({ id: crypto.randomUUID(), type: '@pjama/test', name })
            }
            onRemove={(id) =>
                setItems((current) => current.filter((item) => item.id !== id))
            }
            emptyText="Nothing yet"
            placeholder="Search checks…"
        />
    );
}

const meta = {
    component: CheckList,
    args: { initial: [checks[0], checks[3]] },
    decorators: [
        (Story) => (
            <div style={{ width: 360, padding: 16 }}>
                <Story />
            </div>
        ),
    ],
} satisfies Meta<ComponentProps<typeof CheckList>>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Idle: Story = {};

export const Editing: Story = {
    play: async () => {
        await userEvent.tab();
        await userEvent.keyboard('{Enter}');
    },
};

export const Unnamed: Story = {
    args: {
        initial: [
            {
                id: '4f1c2a9e-0000-4000-8000-000000000006',
                type: '@pjama/test',
            },
        ],
    },
};
