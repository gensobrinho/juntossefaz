import { useId, type ComponentPropsWithoutRef } from 'react';
import { CheckboxHint, CheckboxLabel, CheckboxRoot } from './Checkbox.styled';

export interface CheckboxProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type'> {
  label: string;
  helperText?: string;
}

export default function Checkbox({ label, helperText, id, ...props }: CheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;

  return (
    <CheckboxRoot>
      <input {...props} id={inputId} type="checkbox" aria-describedby={helperText ? hintId : undefined} />
      <div>
        <CheckboxLabel htmlFor={inputId}>{label}</CheckboxLabel>
        {helperText && <CheckboxHint id={hintId}>{helperText}</CheckboxHint>}
      </div>
    </CheckboxRoot>
  );
}
