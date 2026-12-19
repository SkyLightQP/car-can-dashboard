import { Input } from 'heroui-native';
import { useState } from 'react';

const NUMBER_INPUT_PATTERN = /^[\d,]*$/;

interface NumberInputProps {
  value: number;
  onChangeValue: (value: number) => void;
  className: string;
  placeholder?: string;
}

function formatNumber(value: number): string {
  return Number.isNaN(value) ? '' : value.toLocaleString('ko-KR');
}

export function NumberInput({ value, onChangeValue, className, placeholder }: NumberInputProps) {
  const [text, setText] = useState(() => formatNumber(value));

  const changeText = (nextText: string) => {
    if (!NUMBER_INPUT_PATTERN.test(nextText)) return;
    setText(nextText);
    const digits = nextText.replaceAll(',', '');
    onChangeValue(digits ? Number(digits) : Number.NaN);
  };

  return (
    <Input
      className={className}
      keyboardType="number-pad"
      onBlur={() => setText(formatNumber(value))}
      onChangeText={changeText}
      placeholder={placeholder}
      value={text}
    />
  );
}
