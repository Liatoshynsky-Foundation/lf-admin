import type { ChangeEvent } from 'react';

import { createDocNode } from '~/__mocks__/utils';

interface MockTextFieldProps {
  title: string;
  fieldType?: 'formatting';
  value: unknown;
  error?: boolean;
  helperText?: string;
  onChange: (value: unknown) => void;
}

export const MockTextField = (props: MockTextFieldProps) =>
  props.fieldType === 'formatting' ? (
    <button onClick={() => props.onChange(createDocNode('Новий текст'))}>{props.title}</button>
  ) : (
    <label>
      {props.title}
      <textarea
        aria-label={props.title}
        value={props.value as string}
        onChange={(event: ChangeEvent<HTMLTextAreaElement>) => props.onChange(event)}
      />
      {props.helperText && <span>{props.helperText}</span>}
    </label>
  );

interface MockImageFieldProps {
  label: string;
  image: { src: string };
  onChange: (next: { src: string }) => void;
}

export const MockImageField = ({ label, image, onChange }: MockImageFieldProps) => (
  <button onClick={() => onChange({ ...image, src: '/replaced.jpg' })}>{`${label}: ${image.src}`}</button>
);
