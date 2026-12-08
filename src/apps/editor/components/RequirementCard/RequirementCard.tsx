import { SpecCard, type SpecCardProps } from '../../elements/SpecCard/SpecCard';
import { DeleteIcon } from '../../icons/icons';
import type { Requirement } from '../../model/types';

interface RequirementCardProps
    extends Omit<
        SpecCardProps<Requirement>,
        'spec' | 'menuItems' | 'tags' | 'fields'
    > {
    requirement: Requirement;
    onDelete: () => void;
}

/** A requirement of the component page, as a card. */
export function RequirementCard({
    requirement,
    onDelete,
    ...props
}: RequirementCardProps) {
    return (
        <SpecCard
            {...props}
            spec={requirement}
            menuItems={[
                {
                    label: 'Delete requirement',
                    icon: DeleteIcon,
                    onSelect: onDelete,
                    tone: 'danger',
                },
            ]}
        />
    );
}
