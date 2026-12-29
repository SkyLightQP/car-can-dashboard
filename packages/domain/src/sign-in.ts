const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type SignInFailureReason = 'invalid' | 'locked' | 'unavailable';

export const signInErrorMessages: Record<SignInFailureReason, string> = {
  invalid: '이메일 또는 비밀번호가 올바르지 않습니다.',
  locked: '지금은 로그인할 수 없습니다. 잠시 후 다시 시도해 주세요.',
  unavailable: '수집 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.',
};

export function validateEmail(value: string): string | null {
  if (!value) return '이메일을 입력해 주세요.';
  if (!EMAIL_PATTERN.test(value)) return '올바른 이메일 형식이 아닙니다.';
  return null;
}

export function validatePassword(value: string): string | null {
  return value ? null : '비밀번호를 입력해 주세요.';
}
