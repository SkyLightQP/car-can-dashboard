import { Input } from 'heroui-native';
import { useState } from 'react';

const INTEGER_INPUT_PATTERN = /^[\d,]*$/;
const DECIMAL_INPUT_PATTERN = /^[\d,]*\.?\d*$/;

interface NumberInputProps {
  value: number;
  onChangeValue: (value: number) => void;
  className: string;
  placeholder?: string;
  allowsDecimal?: boolean;
}

function formatNumber(value: number): string {
  return Number.isNaN(value) ? '' : value.toLocaleString('ko-KR');
}

export function NumberInput({ value, onChangeValue, className, placeholder, allowsDecimal = false }: NumberInputProps) {
  const [text, setText] = useState(() => formatNumber(value));
  const inputPattern = allowsDecimal ? DECIMAL_INPUT_PATTERN : INTEGER_INPUT_PATTERN;

  const changeText = (nextText: string) => {
    if (!inputPattern.test(nextText)) return;
    setText(nextText);
    const digits = nextText.replaceAll(',', '');
    onChangeValue(digits ? Number(digits) : Number.NaN);
  };

  return (
    <Input
      className={className}
      keyboardType={allowsDecimal ? 'decimal-pad' : 'number-pad'}
      onBlur={() => setText(formatNumber(value))}
      onChangeText={changeText}
      placeholder={placeholder}
      value={text}
    />
  );
}
