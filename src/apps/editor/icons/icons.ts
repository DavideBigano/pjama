/**
 * The editor's icons, named after what they stand for rather than what they depict.
 * Import icons from here, never from `lucide-react` directly, so each concept keeps one icon.
 */
import {
    ArrowDownUp,
    ArrowRightLeft,
    Box,
    Braces,
    ClipboardCheck,
    Code,
    Cpu,
    FlaskConical,
    GitMerge,
    Link2,
    ListChecks,
    type LucideIcon,
    PanelsTopLeft,
    Paperclip,
    Plug,
    Route,
    Scale,
    Shapes,
    ShieldCheck,
    User,
} from 'lucide-react';

export type { LucideIcon as Icon } from 'lucide-react';
export {
    ArrowDownUp as ContainmentIcon,
    ArrowDownUp as ImplementationIcon,
    ArrowRightLeft as DependencyIcon,
    Box as ComponentIcon,
    Braces as TypeIcon,
    ChevronDown as SuggestionsIcon,
    ClipboardCheck as ReviewIcon,
    Code as SnippetIcon,
    Copy as CopyIcon,
    Cpu as TechnologyIcon,
    Ellipsis as MenuIcon,
    FlaskConical as TestIcon,
    GitMerge as DerivationIcon,
    Link2 as RelationshipIcon,
    ListChecks as RequirementIcon,
    PanelsTopLeft as MockupIcon,
    Paperclip as ResourceIcon,
    Plug as InterfaceIcon,
    Plus as AddIcon,
    Route as UseCaseIcon,
    Scale as DecisionIcon,
    Shapes as GenericItemIcon,
    ShieldAlert as UnenforcedIcon,
    ShieldCheck as EnforcedIcon,
    Tag as CategoryIcon,
    Trash2 as DeleteIcon,
    User as ActorIcon,
    X as RemoveIcon,
} from 'lucide-react';

const ITEM_TYPE_ICONS: Record<string, LucideIcon> = {
    '@pjama/component': Box,
    '@pjama/requirement': ListChecks,
    '@pjama/use-case': Route,
    '@pjama/interface': Plug,
    '@pjama/snippet': Code,
    '@pjama/type': Braces,
    '@pjama/mockup': PanelsTopLeft,
    '@pjama/technology': Cpu,
    '@pjama/actor': User,
    '@pjama/resource': Paperclip,
    '@pjama/decision': Scale,
    '@pjama/review': ClipboardCheck,
    '@pjama/test': FlaskConical,
    '@pjama/containment': ArrowDownUp,
    '@pjama/implementation': ArrowDownUp,
    '@pjama/dependency': ArrowRightLeft,
    '@pjama/derivation': GitMerge,
    '@pjama/enforcement': ShieldCheck,
};

/** Given an item type, returns the associated icon. */
export function getItemIcon(type: string): LucideIcon {
    /** generic relationships, named `<source>-to-<target>`. */
    const PJAMA_LINK_TYPE = /^@pjama\/[a-z-]+-to-[a-z-]+$/;

    return (
        ITEM_TYPE_ICONS[type] ?? (PJAMA_LINK_TYPE.test(type) ? Link2 : Shapes)
    );
}
