import { Chip, type ChipColor, cn } from 'heroui-native';

interface StatusChipProps {
  color: ChipColor;
  label: string;
  className?: string;
}

export function StatusChip({ color, label, className }: StatusChipProps) {
  return (
    <Chip className={cn('h-5 self-center rounded-full px-1 py-0', className)} color={color} size="sm" variant="soft">
      <Chip.Label className="px-0.5 text-xs leading-5 font-semibold">{label}</Chip.Label>
    </Chip>
  );
}
