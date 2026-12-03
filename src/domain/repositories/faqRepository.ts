import type { LocalizedRichText, LocalizedString } from '~/domain/entities/BaseContent';
import type { FaqItem } from '~/domain/entities/Faq';

export type FaqItemInput = {
  id?: string;
  question: LocalizedString;
  answer: LocalizedRichText;
};

export interface IFaqRepository {
  findFaqItems(): Promise<FaqItem[]>;
  updateFaqItems(items: FaqItemInput[]): Promise<FaqItem[]>;
}
