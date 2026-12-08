import { describe, expect, test } from 'vitest';
import {
    ComponentIcon,
    ContainmentIcon,
    DependencyIcon,
    DerivationIcon,
    EnforcedIcon,
    GenericItemIcon,
    getItemIcon,
    ImplementationIcon,
    RelationshipIcon,
} from './icons';

describe('getItemIcon', () => {
    test.each([
        ['@pjama/component', ComponentIcon],
        ['@pjama/containment', ContainmentIcon],
        ['@pjama/implementation', ImplementationIcon],
        ['@pjama/dependency', DependencyIcon],
        ['@pjama/derivation', DerivationIcon],
        ['@pjama/enforcement', EnforcedIcon],
        ['@pjama/component-to-resource', RelationshipIcon],
        ['@pjama/step-to-next', RelationshipIcon],
        ['@pjama/use-case-step', GenericItemIcon],
        ['@acme/threat', GenericItemIcon],
        ['@acme/threat-to-asset', GenericItemIcon],
    ])('draws %s with its icon', (type, icon) => {
        expect(getItemIcon(type)).toBe(icon);
    });
});
