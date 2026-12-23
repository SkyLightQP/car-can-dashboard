import { signInErrorMessages, validateEmail, validatePassword } from '@car-can-collector/domain/sign-in';
import { Redirect } from 'expo-router';
import { Button } from 'heroui-native';
import { useRef, useState } from 'react';
import { Text, type TextInputInstance, View } from 'react-native';

import { useSession } from '@/auth/session';
import { AuthCardScreen } from '@/components/AuthCardScreen';
import { PendingButton } from '@/components/PendingButton';
import { RequiredTextField } from '@/components/RequiredTextField';
import { ServerAddressDialog } from '@/components/ServerAddressDialog';

type FieldName = 'email' | 'password';

interface LoginField {
  value: string;
  error: string | null;
  isEdited: boolean;
}

type LoginFields = Record<FieldName, LoginField>;

const fieldValidators: Record<FieldName, (value: string) => string | null> = {
  email: validateEmail,
  password: validatePassword,
};

const emptyFields: LoginFields = {
  email: { value: '', error: null, isEdited: false },
  password: { value: '', error: null, isEdited: false },
};

function validatedField(name: FieldName, field: LoginField): LoginField {
  return { value: field.value, error: fieldValidators[name](field.value), isEdited: false };
}

export default function LoginScreen() {
  const { session, signIn } = useSession();
  const [fields, setFields] = useState(emptyFields);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isServerDialogOpen, setIsServerDialogOpen] = useState(false);
  const emailInput = useRef<TextInputInstance>(null);
  const passwordInput = useRef<TextInputInstance>(null);

  if (session.status === 'noServer') return <Redirect href="/server" />;
  if (session.status === 'signedIn') return <Redirect href="/" />;

  const changeField = (name: FieldName, value: string) => {
    setFields((current) => ({ ...current, [name]: { ...current[name], value, isEdited: true } }));
  };

  const commitField = (name: FieldName) => {
    setFields((current) =>
      current[name].isEdited ? { ...current, [name]: validatedField(name, current[name]) } : current
    );
  };

  const submit = async () => {
    if (isPending) return;
    const email = validatedField('email', fields.email);
    const password = validatedField('password', fields.password);
    setFields({ email, password });
    if (email.error) {
      emailInput.current?.focus();
      return;
    }
    if (password.error) {
      passwordInput.current?.focus();
      return;
    }

    setIsPending(true);
    const failure = await signIn(email.value, password.value);
    setIsPending(false);
    setSubmitError(failure && signInErrorMessages[failure]);
  };

  const closeServerDialog = () => {
    setIsServerDialogOpen(false);
    setSubmitError(null);
  };

  return (
    <AuthCardScreen description="계정 정보를 입력해 주세요." title="로그인">
      <View className="flex flex-col gap-4">
        <RequiredTextField
          ref={emailInput}
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          error={fields.email.error}
          inputMode="email"
          keyboardType="email-address"
          label="이메일"
          onBlur={() => commitField('email')}
          onChangeText={(value) => changeField('email', value)}
          onSubmitEditing={() => passwordInput.current?.focus()}
          returnKeyType="next"
          submitBehavior="submit"
          textContentType="emailAddress"
          value={fields.email.value}
        />
        <RequiredTextField
          ref={passwordInput}
          autoCapitalize="none"
          autoComplete="current-password"
          autoCorrect={false}
          error={fields.password.error}
          label="비밀번호"
          onBlur={() => commitField('password')}
          onChangeText={(value) => changeField('password', value)}
          onSubmitEditing={() => void submit()}
          returnKeyType="go"
          secureTextEntry
          textContentType="password"
          value={fields.password.value}
        />
        {submitError ? (
          <Text accessibilityLiveRegion="polite" className="text-sm text-[var(--danger)]" role="alert">
            {submitError}
          </Text>
        ) : null}
        <PendingButton className="mt-2 w-full" isPending={isPending} onPress={() => void submit()} variant="primary">
          로그인
        </PendingButton>
        <Button className="w-full" isDisabled={isPending} onPress={() => setIsServerDialogOpen(true)} variant="ghost">
          서버 주소 변경
        </Button>
      </View>
      <ServerAddressDialog isOpen={isServerDialogOpen} onClose={closeServerDialog} />
    </AuthCardScreen>
  );
}
