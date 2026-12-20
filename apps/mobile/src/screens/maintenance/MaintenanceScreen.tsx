import { View } from 'react-native';

import { TabScreen } from '@/components/TabScreen';
import { MaintenanceSections } from '@/screens/maintenance/MaintenanceSections';

export function MaintenanceScreen() {
  return (
    <TabScreen>
      <View className="flex-col gap-3">
        <MaintenanceSections />
      </View>
    </TabScreen>
  );
}
