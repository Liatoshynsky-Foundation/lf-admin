import type { LocalizedRichText, LocalizedString } from './BaseContent';

export type FaqItem = {
  id: string;
  question: LocalizedString;
  answer: LocalizedRichText;
};
