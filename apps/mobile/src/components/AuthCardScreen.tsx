import { Card } from 'heroui-native';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';

import { ThemeToggle } from '@/components/ThemeToggle';

interface AuthCardScreenProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthCardScreen({ title, description, children }: AuthCardScreenProps) {
  return (
    <View className="pt-safe pb-safe flex-1 bg-background">
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <ScrollView
          contentContainerClassName="relative grow items-center justify-center px-4 py-10"
          keyboardShouldPersistTaps="handled"
        >
          <View className="absolute top-4 right-4">
            <ThemeToggle variant="icon" />
          </View>
          <Card className="w-full max-w-sm gap-3 rounded-2xl p-6">
            <Card.Header className="mb-6 flex flex-col gap-1">
              <Card.Title className="text-xl leading-6 font-semibold">{title}</Card.Title>
              <Card.Description className="text-sm text-[var(--muted)]">{description}</Card.Description>
            </Card.Header>
            <Card.Body>{children}</Card.Body>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
