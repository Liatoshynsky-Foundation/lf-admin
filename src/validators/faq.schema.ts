import type { JSONContent } from '@tiptap/core';
import { z } from 'zod';

import {
  FAQ_ANSWER_MAX_LENGTH,
  FAQ_MAX_ITEMS,
  FAQ_QUESTION_MAX_LENGTH,
  FAQ_VALIDATION_MESSAGES
} from '~/constants/faq';
import { TipTapNodeTypes } from '~/types/enums/common.enums';
import { getRichTextLength } from '~/utils/getRichTextLength';
import { ParagraphNodeSchema } from '~/validators/tiptap.schema';

const parseJsonString = (value: unknown): unknown => {
  if (typeof value !== 'string') return value;

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

const normalizeAnswer = (value: unknown): unknown => {
  const parsed = value === '' ? null : parseJsonString(value);

  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const { type, content } = parsed as { type?: unknown; content?: unknown };
    if (Object.keys(parsed).length === 0) return null;
    if (type === TipTapNodeTypes.doc && Array.isArray(content) && content.length === 0) return null;
  }

  return parsed;
};

const questionSchema = z.string().max(FAQ_QUESTION_MAX_LENGTH, FAQ_VALIDATION_MESSAGES.questionTooLong);

const answerDocSchema = z.object({
  type: z.literal(TipTapNodeTypes.doc),
  content: z.array(ParagraphNodeSchema).min(1)
});

const answerSchema = z
  .preprocess(
    normalizeAnswer,
    z
      .custom<JSONContent>((val) => answerDocSchema.safeParse(val).success, FAQ_VALIDATION_MESSAGES.answerInvalid)
      .transform((val) => answerDocSchema.parse(val))
      .nullable()
      .optional()
  )
  .transform((value) => (value ?? null) as JSONContent | null)
  .refine((value) => getRichTextLength(value) <= FAQ_ANSWER_MAX_LENGTH, {
    message: FAQ_VALIDATION_MESSAGES.answerTooLong
  });

const faqItemSchema = z.object({
  question: z.object({
    uk: questionSchema,
    en: questionSchema
  }),
  answer: z.object({
    uk: answerSchema,
    en: answerSchema
  })
});

export const zFaqItemsSchema = z.array(faqItemSchema).max(FAQ_MAX_ITEMS, FAQ_VALIDATION_MESSAGES.itemsLimit);

export type FaqItemsSchemaInput = z.input<typeof zFaqItemsSchema>;
