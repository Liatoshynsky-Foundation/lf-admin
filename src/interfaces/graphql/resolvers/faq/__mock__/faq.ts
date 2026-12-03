import type { JSONContent } from '@tiptap/core';

import type { FaqItemInput } from '~/domain/repositories/faqRepository';

export const FIRST_ID = '1';
export const SECOND_ID = '2';

export const paragraphDoc = (...texts: string[]): JSONContent => ({
  type: 'doc',
  content: texts.map((text) =>
    text ? { type: 'paragraph', content: [{ type: 'text', text }] } : { type: 'paragraph' }
  )
});

export const formattedDoc: JSONContent = {
  type: 'doc',
  content: [
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Bold', marks: [{ type: 'bold' }] },
        { type: 'text', text: ' and ' },
        { type: 'text', text: 'link', marks: [{ type: 'link', attrs: { href: 'https://example.com' } }] }
      ]
    }
  ]
};

export const faqItemsInput: FaqItemInput[] = [
  {
    question: { uk: 'Як підтримати?', en: 'How to support?' },
    answer: { uk: formattedDoc, en: paragraphDoc('Donate') }
  },
  {
    question: { uk: 'Лише українською', en: '' },
    answer: { uk: null, en: null }
  }
];
