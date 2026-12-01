import { describe, expect, test } from 'vitest';
import { getItemHref } from './routes';

describe('getItemHref', () => {
    test("links to the item's page by its id", () => {
        expect(getItemHref('4f1c2a9e-0000-4000-8000-000000000001')).toBe(
            '#/items/4f1c2a9e-0000-4000-8000-000000000001',
        );
    });
});
