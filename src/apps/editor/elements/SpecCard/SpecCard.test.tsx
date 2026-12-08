import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import type { Requirement, Test } from '../../model/types';
import { SpecCard } from './SpecCard';

const requirement: Requirement = {
    id: '4f1c2a9e-0000-4000-8000-000000000010',
    type: '@pjama/requirement',
    name: 'Names are required',
    description: 'A component always has a name.',
};

const check: Test = {
    id: '4f1c2a9e-0000-4000-8000-000000000020',
    type: '@pjama/test',
    name: 'rejects empty names',
};

const origin: Requirement = {
    id: '4f1c2a9e-0000-4000-8000-000000000040',
    type: '@pjama/requirement',
    name: 'Items are identifiable',
};

const noop = () => {};

const noSearch = () => [];

const found: Test = {
    id: '4f1c2a9e-0000-4000-8000-000000000060',
    type: '@pjama/test',
    name: 'trims surrounding spaces',
};

const searchChecks = () => [{ items: [found] }];

describe('SpecCard', () => {
    test('asks to open when its name is clicked', async () => {
        const onOpenChange = vi.fn();
        const screen = await render(
            <SpecCard
                spec={requirement}
                checks={[]}
                origins={[]}
                categories={[]}
                search={() => []}
                onLink={() => {}}
                onCreate={() => {}}
                onUnlink={() => {}}
                open={false}
                onOpenChange={onOpenChange}
                onChange={() => {}}
                menuItems={[]}
            />,
        );
        await screen
            .getByRole('button', { name: 'Names are required' })
            .click();
        expect(onOpenChange).toHaveBeenCalledWith(true);
    });

    test('asks to open when clicked outside its controls', async () => {
        const onOpenChange = vi.fn();
        const screen = await render(
            <SpecCard
                spec={requirement}
                checks={[]}
                origins={[]}
                categories={[]}
                search={() => []}
                onLink={() => {}}
                onCreate={() => {}}
                onUnlink={() => {}}
                open={false}
                onOpenChange={onOpenChange}
                onChange={() => {}}
                menuItems={[]}
            />,
        );
        await screen.getByText('A component always has a name.').click();
        expect(onOpenChange).toHaveBeenCalledWith(true);
    });

    test('asks to close when an open card is clicked outside its controls', async () => {
        const onOpenChange = vi.fn();
        const screen = await render(
            <SpecCard
                spec={requirement}
                checks={[]}
                origins={[]}
                categories={[]}
                search={() => []}
                onLink={() => {}}
                onCreate={() => {}}
                onUnlink={() => {}}
                open
                onOpenChange={onOpenChange}
                onChange={() => {}}
                menuItems={[]}
            />,
        );
        await screen.getByText('Notes', { exact: true }).click();
        expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    test("doesn't toggle when one of its fields is edited", async () => {
        const onOpenChange = vi.fn();
        const screen = await render(
            <SpecCard
                spec={requirement}
                checks={[]}
                origins={[]}
                categories={[]}
                search={() => []}
                onLink={() => {}}
                onCreate={() => {}}
                onUnlink={() => {}}
                open
                onOpenChange={onOpenChange}
                onChange={() => {}}
                menuItems={[]}
            />,
        );
        await screen.getByRole('button', { name: 'Name' }).click();
        expect(onOpenChange).not.toHaveBeenCalled();
    });

    test("doesn't toggle when a chip list is opened", async () => {
        const onOpenChange = vi.fn();
        const screen = await render(
            <SpecCard
                spec={requirement}
                checks={[]}
                origins={[]}
                categories={[]}
                search={() => []}
                onLink={() => {}}
                onCreate={() => {}}
                onUnlink={() => {}}
                open
                onOpenChange={onOpenChange}
                onChange={() => {}}
                menuItems={[]}
            />,
        );
        await screen.getByText('Add checks').click();
        expect(onOpenChange).not.toHaveBeenCalled();
    });

    test("doesn't toggle when an option of a chip list is picked", async () => {
        const onOpenChange = vi.fn();
        const screen = await render(
            <SpecCard
                spec={requirement}
                checks={[]}
                origins={[]}
                categories={[]}
                search={searchChecks}
                onLink={() => {}}
                onCreate={() => {}}
                onUnlink={() => {}}
                open
                onOpenChange={onOpenChange}
                onChange={() => {}}
                menuItems={[]}
            />,
        );
        await screen.getByText('Add checks').click();
        // Forced: without the styles, the next field overlaps the options
        await screen
            .getByRole('option', { name: /trims surrounding spaces/ })
            .click({ force: true });
        expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('reports the whole spec with the edited field', async () => {
        const onChange = vi.fn();
        const screen = await render(
            <SpecCard
                spec={requirement}
                checks={[]}
                origins={[]}
                categories={[]}
                search={() => []}
                onLink={() => {}}
                onCreate={() => {}}
                onUnlink={() => {}}
                open
                onOpenChange={() => {}}
                onChange={onChange}
                menuItems={[]}
            />,
        );
        await screen.getByRole('button', { name: 'Name' }).click();
        await userEvent.keyboard(
            '{Control>}a{/Control}Names are mandatory{Enter}',
        );
        expect(onChange).toHaveBeenCalledWith({
            ...requirement,
            name: 'Names are mandatory',
        });
    });

    test("doesn't toggle when its id is copied", async () => {
        const onOpenChange = vi.fn();
        const screen = await render(
            <SpecCard
                spec={requirement}
                checks={[]}
                origins={[]}
                categories={[]}
                search={() => []}
                onLink={() => {}}
                onCreate={() => {}}
                onUnlink={() => {}}
                open={false}
                onOpenChange={onOpenChange}
                onChange={() => {}}
                menuItems={[]}
            />,
        );
        await screen.getByRole('button', { name: 'Copy id 4f1c2a9e' }).click();
        expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('reports the spec with the edited category', async () => {
        const onChange = vi.fn();
        const screen = await render(
            <SpecCard
                spec={requirement}
                checks={[]}
                origins={[]}
                categories={[]}
                open
                onOpenChange={noop}
                onChange={onChange}
                search={noSearch}
                onLink={noop}
                onCreate={noop}
                onUnlink={noop}
                menuItems={[]}
            />,
        );
        await screen.getByRole('button', { name: 'Category' }).click();
        await userEvent.keyboard('validation{Enter}');
        expect(onChange).toHaveBeenCalledWith({
            ...requirement,
            category: 'validation',
        });
    });

    test('asks to link a check from the enforcements', async () => {
        const onLink = vi.fn();
        const screen = await render(
            <SpecCard
                spec={requirement}
                checks={[]}
                origins={[]}
                categories={[]}
                open
                onOpenChange={noop}
                onChange={noop}
                search={searchChecks}
                onLink={onLink}
                onCreate={noop}
                onUnlink={noop}
                menuItems={[]}
            />,
        );
        await screen.getByText('Add checks').click();
        await userEvent.keyboard('trims{Enter}');
        expect(onLink).toHaveBeenCalledWith('@pjama/enforcement', found.id);
    });

    test('asks to link an origin from the derivations', async () => {
        const onLink = vi.fn();
        const screen = await render(
            <SpecCard
                spec={requirement}
                checks={[]}
                origins={[]}
                categories={[]}
                open
                onOpenChange={noop}
                onChange={noop}
                search={searchChecks}
                onLink={onLink}
                onCreate={noop}
                onUnlink={noop}
                menuItems={[]}
            />,
        );
        await screen.getByText('Add origins').click();
        await userEvent.keyboard('trims{Enter}');
        expect(onLink).toHaveBeenCalledWith('@pjama/derivation', found.id);
    });

    test('asks to unlink a removed check', async () => {
        const onUnlink = vi.fn();
        const screen = await render(
            <SpecCard
                spec={requirement}
                checks={[check]}
                origins={[]}
                categories={[]}
                open
                onOpenChange={noop}
                onChange={noop}
                search={noSearch}
                onLink={noop}
                onCreate={noop}
                onUnlink={onUnlink}
                menuItems={[]}
            />,
        );
        await screen.getByText('rejects empty names').click();
        await screen
            .getByRole('button', { name: 'Remove rejects empty names' })
            .click();
        expect(onUnlink).toHaveBeenCalledWith('@pjama/enforcement', check.id);
    });

    test('asks to unlink a removed origin', async () => {
        const onUnlink = vi.fn();
        const screen = await render(
            <SpecCard
                spec={requirement}
                checks={[]}
                origins={[origin]}
                categories={[]}
                open
                onOpenChange={noop}
                onChange={noop}
                search={noSearch}
                onLink={noop}
                onCreate={noop}
                onUnlink={onUnlink}
                menuItems={[]}
            />,
        );
        await screen.getByText('Items are identifiable').click();
        await screen
            .getByRole('button', { name: 'Remove Items are identifiable' })
            .click();
        expect(onUnlink).toHaveBeenCalledWith('@pjama/derivation', origin.id);
    });

    test('asks to create and link a check named after the search', async () => {
        const onCreate = vi.fn();
        const screen = await render(
            <SpecCard
                spec={requirement}
                checks={[]}
                origins={[]}
                categories={[]}
                open
                onOpenChange={noop}
                onChange={noop}
                search={noSearch}
                onLink={noop}
                onCreate={onCreate}
                onUnlink={noop}
                menuItems={[]}
            />,
        );
        await screen.getByText('Add checks').click();
        await userEvent.keyboard('loads a map{Enter}');
        expect(onCreate).toHaveBeenCalledWith(
            '@pjama/enforcement',
            'loads a map',
        );
    });
});
