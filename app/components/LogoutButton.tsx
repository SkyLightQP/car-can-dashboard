import { Form } from 'react-router';

import { cn } from '@/libs/utils';

const classByVariant = {
  nav: 'min-h-10 rounded-xl px-3.5 text-[13px] text-[var(--muted)] hover:bg-[var(--default)] hover:text-[var(--foreground)]',
  row: 'min-h-[52px] px-4 text-[15px] text-[var(--danger)]',
};

export function LogoutButton({ variant }: { variant: keyof typeof classByVariant }) {
  return (
    <Form action="/logout" method="post">
      <button
        className={cn('flex w-full items-center text-left font-medium transition-colors', classByVariant[variant])}
        type="submit"
      >
        로그아웃
      </button>
    </Form>
  );
}
