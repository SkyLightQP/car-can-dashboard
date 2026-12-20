import type { TabTriggerSlotProps } from 'expo-router/ui';
import { cn } from 'heroui-native';
import { Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import type { NavItem } from '@/components/nav-items';

interface TabButtonProps extends TabTriggerSlotProps {
  item: NavItem;
  isAlerted: boolean;
}

export function TabButton({ item, isAlerted, isFocused, onPress, onLongPress }: TabButtonProps) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      className={cn(
        'relative flex-1 items-center justify-center gap-px rounded-full',
        isFocused && 'bg-[var(--accent-soft)]'
      )}
      onLongPress={onLongPress}
      onPress={onPress}
    >
      <Icon
        className="size-[22px]"
        name={item.icon}
        colorClassName={isFocused ? 'accent-[var(--accent)]' : 'accent-[var(--default-foreground)]'}
      />
      <Text
        className={cn(
          'text-[11px] leading-normal font-semibold',
          isFocused ? 'text-[var(--accent)]' : 'text-[var(--default-foreground)]'
        )}
      >
        {item.tabLabel}
      </Text>
      {isAlerted ? (
        <View
          accessibilityLabel="점검 필요"
          className="absolute top-[7px] left-1/2 ml-[5px] size-2 rounded-full bg-[var(--danger)]"
        />
      ) : null}
    </Pressable>
  );
}
