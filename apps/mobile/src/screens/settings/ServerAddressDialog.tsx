import { Dialog } from 'heroui-native';
import { View } from 'react-native';

import { useSession } from '@/auth/session';
import { ServerAddressForm } from '@/components/ServerAddressForm';
import { SettingsDialog } from '@/screens/settings/SettingsDialog';

interface ServerAddressDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ServerAddressDialog({ isOpen, onClose }: ServerAddressDialogProps) {
  const { session, connectServer } = useSession();
  if (session.status === 'noServer') return null;

  return (
    <SettingsDialog isOpen={isOpen} onClose={onClose}>
      <Dialog.Title className="text-base font-medium text-foreground">서버 주소 변경</Dialog.Title>
      <View className="mt-2 py-[3px]">
        <ServerAddressForm
          connectServer={connectServer}
          initialAddress={session.server}
          notice={session.status === 'signedIn' ? '주소를 바꾸면 로그아웃됩니다.' : undefined}
          onCancel={onClose}
          onConnected={onClose}
          submitLabel="저장"
        />
      </View>
    </SettingsDialog>
  );
}
