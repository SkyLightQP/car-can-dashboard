import { View } from 'react-native';

import { TabScreen } from '@/components/TabScreen';
import { AppPreferencesCard } from '@/screens/settings/AppPreferencesCard';
import { SettingsSections } from '@/screens/settings/SettingsSections';

export function SettingsScreen() {
  return (
    <TabScreen>
      <View className="flex flex-col gap-3">
        <SettingsSections />
        <AppPreferencesCard />
      </View>
    </TabScreen>
  );
}
