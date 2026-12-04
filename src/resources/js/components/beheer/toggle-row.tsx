import { Switch } from '@/components/ui/switch';

type Props = {
    id: string;
    label: string;
    description: string;
    checked: boolean;
    onChange: (value: boolean) => void;
};

/**
 * Een aan/uit-instelling met uitleg eronder. Het label is aanklikbaar.
 */
export function ToggleRow({
    id,
    label,
    description,
    checked,
    onChange,
}: Props) {
    return (
        <div className="flex items-start justify-between gap-4 rounded-lg border px-4 py-3">
            <div className="grid gap-0.5">
                <label htmlFor={id} className="text-sm font-medium">
                    {label}
                </label>
                <p
                    id={`${id}-hint`}
                    className="text-xs text-pretty text-muted-foreground"
                >
                    {description}
                </p>
            </div>
            <Switch
                id={id}
                checked={checked}
                onCheckedChange={onChange}
                aria-describedby={`${id}-hint`}
                className="mt-0.5"
            />
        </div>
    );
}
