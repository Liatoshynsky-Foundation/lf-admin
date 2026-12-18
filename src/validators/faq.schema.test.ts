import { FAQ_ANSWER_MAX_LENGTH, FAQ_QUESTION_MAX_LENGTH, FAQ_VALIDATION_MESSAGES } from '~/constants/faq';
import { faqItemsInput, formattedDoc, paragraphDoc } from '~/interfaces/graphql/resolvers/faq/__mock__/faq';
import { zFaqItemsSchema } from '~/validators/faq.schema';

const emptyItem = { question: { uk: '', en: '' }, answer: { uk: null, en: null } };

describe('zFaqItemsSchema', () => {
  it('accepts an empty list', () => {
    expect(zFaqItemsSchema.parse([])).toEqual([]);
  });

  it('accepts empty and partially completed records and keeps formatting and order', () => {
    const input = [emptyItem, ...faqItemsInput];

    expect(zFaqItemsSchema.parse(input)).toEqual(input);
  });

  it('parses serialized JSON answers', () => {
    const [parsed] = zFaqItemsSchema.parse([
      { question: { uk: '', en: '' }, answer: { uk: JSON.stringify(formattedDoc) } }
    ]);

    expect(parsed.answer).toEqual({ uk: formattedDoc, en: null });
  });

  it.each([undefined, null, ''])('normalizes empty answer value (%p) to null', (emptyAnswer) => {
    const [parsed] = zFaqItemsSchema.parse([{ ...emptyItem, answer: { uk: emptyAnswer, en: null } }]);

    expect(parsed.answer).toEqual({ uk: null, en: null });
  });

  it('allows up to 100 records, counting empty records', () => {
    expect(zFaqItemsSchema.safeParse(Array(100).fill(emptyItem)).success).toBe(true);

    const result = zFaqItemsSchema.safeParse(Array(101).fill(emptyItem));
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe(FAQ_VALIDATION_MESSAGES.itemsLimit);
  });

  it('limits questions to the configured character length including spaces', () => {
    const atLimit = ` ${'a'.repeat(FAQ_QUESTION_MAX_LENGTH - 1)}`;
    const [parsed] = zFaqItemsSchema.parse([{ ...emptyItem, question: { uk: atLimit, en: atLimit } }]);

    expect(parsed.question).toEqual({ uk: atLimit, en: atLimit });

    const overLimit = zFaqItemsSchema.safeParse([
      { ...emptyItem, question: { uk: `  ${'a'.repeat(FAQ_QUESTION_MAX_LENGTH - 1)}`, en: '' } }
    ]);
    expect(overLimit.success).toBe(false);
    expect(overLimit.error?.issues[0].message).toBe(FAQ_VALIDATION_MESSAGES.questionTooLong);
  });

  it('limits answers to the configured text length across paragraphs, ignoring markup', () => {
    const firstParagraphLength = Math.floor(FAQ_ANSWER_MAX_LENGTH / 2);
    const secondParagraphLength = FAQ_ANSWER_MAX_LENGTH - firstParagraphLength;
    const atLimit = paragraphDoc('a'.repeat(firstParagraphLength), '', 'b'.repeat(secondParagraphLength));
    const formattedAtLimit = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'x'.repeat(FAQ_ANSWER_MAX_LENGTH),
              marks: [{ type: 'bold' }, { type: 'italic' }]
            }
          ]
        }
      ]
    };

    expect(zFaqItemsSchema.safeParse([{ ...emptyItem, answer: { uk: atLimit, en: formattedAtLimit } }]).success).toBe(
      true
    );

    const overLimit = zFaqItemsSchema.safeParse([
      {
        ...emptyItem,
        answer: { uk: null, en: paragraphDoc('a'.repeat(firstParagraphLength), 'b'.repeat(secondParagraphLength + 1)) }
      }
    ]);
    expect(overLimit.success).toBe(false);
    expect(overLimit.error?.issues[0].message).toBe(FAQ_VALIDATION_MESSAGES.answerTooLong);
  });

  it.each([
    ['non-doc object', { type: 'heading' }],
    ['doc without paragraphs', { type: 'doc', content: [] }],
    ['plain text', 'plain text']
  ])('rejects invalid answer (%s) with localized message at field path', (_description, invalidAnswer) => {
    const result = zFaqItemsSchema.safeParse([{ ...emptyItem, answer: { uk: invalidAnswer, en: null } }]);

    expect(result.success).toBe(false);
    expect(result.error?.issues).toContainEqual(
      expect.objectContaining({
        path: [0, 'answer', 'uk'],
        message: FAQ_VALIDATION_MESSAGES.answerInvalid
      })
    );
  });
});
