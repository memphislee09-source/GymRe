import React, { useEffect, useRef, useState } from 'react';
import {
  formatEditableNumber,
  normalizeEditableNumber,
  type NumberInputMode,
} from '../utils/numberInput';

interface EditableNumberInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange' | 'inputMode'> {
  value: number | null | undefined;
  onChange: (value: number) => void;
  mode?: NumberInputMode;
  selectOnFocus?: boolean;
}

export const EditableNumberInput = React.forwardRef<HTMLInputElement, EditableNumberInputProps>(function EditableNumberInput(
  {
    value,
    onChange,
    mode = 'integer',
    selectOnFocus = true,
    onBlur,
    onFocus,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const [draft, setDraft] = useState(() => (
    value === null || value === undefined ? '' : formatEditableNumber(value, mode)
  ));
  const isFocusedRef = useRef(false);

  useEffect(() => {
    if (!isFocusedRef.current) {
      setDraft(value === null || value === undefined ? '' : formatEditableNumber(value, mode));
    }
  }, [value, mode]);

  const commit = (nextValue: string) => {
    const parsed = normalizeEditableNumber(nextValue, mode);
    const shouldShowEmpty = nextValue.trim() === '';
    setDraft(shouldShowEmpty ? '' : formatEditableNumber(parsed, mode));
    onChange(parsed);
  };

  return (
    <input
      {...rest}
      ref={ref}
      type="text"
      inputMode={mode === 'integer' ? 'numeric' : 'decimal'}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onFocus={(event) => {
        isFocusedRef.current = true;
        if (selectOnFocus) {
          event.currentTarget.select();
        }
        onFocus?.(event);
      }}
      onClick={(event) => {
        if (selectOnFocus) {
          event.currentTarget.select();
        }
      }}
      onBlur={(event) => {
        isFocusedRef.current = false;
        commit(event.currentTarget.value);
        onBlur?.(event);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.currentTarget.blur();
        }
        onKeyDown?.(event);
      }}
    />
  );
});
