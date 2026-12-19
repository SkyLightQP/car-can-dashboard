import { signInErrorMessages, validateEmail, validatePassword } from '@car-can-collector/domain/sign-in';
import { Redirect } from 'expo-router';
import { Card, cn, FieldError, Input, TextField } from 'heroui-native';
import { type ComponentPropsWithRef, useRef, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, Text, type TextInputInstance, View } from 'react-native';

import { useSession } from '@/auth/session';
import { PendingButton } from '@/components/PendingButton';
import { ThemeToggle } from '@/components/ThemeToggle';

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
  const emailInput = useRef<TextInputInstance>(null);
  const passwordInput = useRef<TextInputInstance>(null);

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
    if (!failure) return;
    setIsPending(false);
    setSubmitError(signInErrorMessages[failure]);
  };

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
              <Card.Title className="text-xl leading-6 font-semibold">로그인</Card.Title>
              <Card.Description className="text-sm text-[var(--muted)]">계정 정보를 입력해 주세요.</Card.Description>
            </Card.Header>
            <Card.Body>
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
                <PendingButton
                  className="mt-2 w-full"
                  isPending={isPending}
                  onPress={() => void submit()}
                  variant="primary"
                >
                  로그인
                </PendingButton>
              </View>
            </Card.Body>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

interface RequiredTextFieldProps extends ComponentPropsWithRef<typeof Input> {
  label: string;
  error: string | null;
}

function RequiredTextField({ label, error, ...inputProps }: RequiredTextFieldProps) {
  const isInvalid = error !== null;

  return (
    <TextField className="gap-1" isInvalid={isInvalid}>
      <View className="flex-row">
        <Text className={cn('text-sm font-medium', isInvalid ? 'text-danger' : 'text-foreground')}>{label}</Text>
        <Text className="ms-0.5 text-sm font-medium text-danger">*</Text>
      </View>
      <Input
        className={cn(
          'android:border android:[elevation:0] h-10.5 min-h-0 py-2 text-base text-field-foreground',
          !isInvalid && 'android:border-field-border'
        )}
        {...inputProps}
      />
      <FieldError className="px-1" classNames={{ text: 'text-xs' }}>
        {error}
      </FieldError>
    </TextField>
  );
}
