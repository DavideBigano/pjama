/** A random UUID identifying an item. */
export type Uuid = string;

/** Fields shared by every item: only `id` and `type` are required. */
export interface Item {
    id: Uuid;
    type: string;
}

/** Fields shared by every spec, which states a constraint on the component holding it. */
export interface SpecBase extends Item {
    name?: string;
    description?: string;
    /** Free-form notes, rendered as markdown. */
    notes?: string;
    /** Free-form category; the map's categories are the ones used across its specs. */
    category?: string;
}

/** An atomic statement about a component. */
export interface Requirement extends SpecBase {
    type: '@pjama/requirement';
}

/** Any spec. */
export type Spec = Requirement;

/** An automated, repeatable check run by a plugin. */
export interface Test extends Item {
    type: '@pjama/test';
    name?: string;
    description?: string;
    notes?: string;
    /** Name of the plugin running the test. */
    plugin?: string;
    /** Plugin-specific settings, read and written as a whole. */
    config?: Record<string, unknown>;
}

/** A manual check, assessed by a human or an agent. */
export interface Review extends Item {
    type: '@pjama/review';
    name?: string;
    description?: string;
    notes?: string;
    /** How to carry out the review, rendered as markdown. */
    instructions?: string;
    /** Who must perform the review; either may without it. */
    reviewer?: 'human' | 'agent';
}

/** Anything that checks specs. */
export type Check = Test | Review;

/** Fields shared by every relationship: a directed edge from a source item to a target item. */
export interface RelationshipBase extends Item {
    source: Uuid;
    target: Uuid;
    notes?: string;
}

/** The source check enforces the target spec. */
export interface Enforcement extends RelationshipBase {
    type: '@pjama/enforcement';
}

/** The source spec is derived from the target spec. */
export interface Derivation extends RelationshipBase {
    type: '@pjama/derivation';
}
