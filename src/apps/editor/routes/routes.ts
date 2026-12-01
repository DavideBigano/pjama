import type { Uuid } from '../model/types';

/** The link to an item's page. */
export function getItemHref(id: Uuid): string {
    return `#/items/${id}`;
}
