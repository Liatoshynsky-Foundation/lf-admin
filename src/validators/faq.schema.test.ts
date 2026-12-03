import { FAQ_VALIDATION_MESSAGES } from '~/constants/faq';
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

  it.each([undefined, null, '', {}, { type: 'doc', content: [] }, '{"type":"doc","content":[]}'])(
    'normalizes empty answer value (%p) to null',
    (emptyAnswer) => {
      const [parsed] = zFaqItemsSchema.parse([{ ...emptyItem, answer: { uk: emptyAnswer, en: null } }]);

      expect(parsed.answer).toEqual({ uk: null, en: null });
    }
  );

  it('allows up to 100 records, counting empty records', () => {
    expect(zFaqItemsSchema.safeParse(Array(100).fill(emptyItem)).success).toBe(true);

    const result = zFaqItemsSchema.safeParse(Array(101).fill(emptyItem));
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe(FAQ_VALIDATION_MESSAGES.itemsLimit);
  });

  it('limits questions to 150 characters including spaces', () => {
    const atLimit = ` ${'a'.repeat(149)}`;
    const [parsed] = zFaqItemsSchema.parse([{ ...emptyItem, question: { uk: atLimit, en: atLimit } }]);

    expect(parsed.question).toEqual({ uk: atLimit, en: atLimit });

    const overLimit = zFaqItemsSchema.safeParse([{ ...emptyItem, question: { uk: `  ${'a'.repeat(149)}`, en: '' } }]);
    expect(overLimit.success).toBe(false);
    expect(overLimit.error?.issues[0].message).toBe(FAQ_VALIDATION_MESSAGES.questionTooLong);
  });

  it('limits answers to 500 text characters across paragraphs, ignoring markup', () => {
    const atLimit = paragraphDoc('a'.repeat(250), '', `${'b'.repeat(249)} `);
    const formattedAtLimit = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'x'.repeat(500), marks: [{ type: 'bold' }, { type: 'italic' }] }]
        }
      ]
    };

    expect(zFaqItemsSchema.safeParse([{ ...emptyItem, answer: { uk: atLimit, en: formattedAtLimit } }]).success).toBe(
      true
    );

    const overLimit = zFaqItemsSchema.safeParse([
      { ...emptyItem, answer: { uk: null, en: paragraphDoc('a'.repeat(250), 'b'.repeat(251)) } }
    ]);
    expect(overLimit.success).toBe(false);
    expect(overLimit.error?.issues[0].message).toBe(FAQ_VALIDATION_MESSAGES.answerTooLong);
  });

  it.each([
    ['non-doc object', { type: 'heading' }],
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
