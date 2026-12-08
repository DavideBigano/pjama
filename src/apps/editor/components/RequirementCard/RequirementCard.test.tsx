import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import type { Requirement } from '../../model/types';
import { RequirementCard } from './RequirementCard';

const requirement: Requirement = {
    id: '4f1c2a9e-0000-4000-8000-000000000010',
    type: '@pjama/requirement',
    name: 'Names are required',
};

const noop = () => {};

const noSearch = () => [];

describe('RequirementCard', () => {
    test('asks to be deleted from its menu', async () => {
        const onDelete = vi.fn();
        const screen = await render(
            <RequirementCard
                requirement={requirement}
                checks={[]}
                origins={[]}
                categories={[]}
                open={false}
                onOpenChange={noop}
                onChange={noop}
                search={noSearch}
                onLink={noop}
                onCreate={noop}
                onUnlink={noop}
                onDelete={onDelete}
            />,
        );
        await screen
            .getByRole('button', { name: 'Actions for Names are required' })
            .click();
        await screen
            .getByRole('menuitem', { name: 'Delete requirement' })
            .click();
        expect(onDelete).toHaveBeenCalledOnce();
    });
});
