import type { ChangeEvent, ReactNode } from 'react';

import { createDocNode } from '~/__mocks__/utils';

interface MockTextFieldProps {
  title: string;
  fieldType?: 'formatting';
  value: unknown;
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
  errorMessage?: string;
  onChange: (next: { src: string }) => void;
}

export const MockImageField = ({ label, image, errorMessage, onChange }: MockImageFieldProps) => (
  <div>
    <button onClick={() => onChange({ ...image, src: '/replaced.jpg' })}>{`${label}: ${image.src}`}</button>
    {errorMessage && <span>{errorMessage}</span>}
  </div>
);

export const MockCollapsibleBlock = ({ title, children }: { title: string; children: ReactNode }) => (
  <section aria-label={title}>
    <h2>{title}</h2>
    {children}
  </section>
);
