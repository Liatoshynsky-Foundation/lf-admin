import { getRichTextLength } from './getRichTextLength';

describe('getRichTextLength', () => {
  it('returns 0 for empty values', () => {
    expect(getRichTextLength(null)).toBe(0);
    expect(getRichTextLength(undefined)).toBe(0);
    expect(getRichTextLength({ type: 'doc', content: [{ type: 'paragraph' }] })).toBe(0);
  });

  it('counts text including spaces and ignores marks and paragraph breaks', () => {
    const doc = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Hello ' },
            {
              type: 'text',
              text: 'world',
              marks: [{ type: 'bold' }, { type: 'link', attrs: { href: 'https://example.com' } }]
            }
          ]
        },
        { type: 'paragraph' },
        { type: 'paragraph', content: [{ type: 'text', text: ' ok ' }] }
      ]
    };

    expect(getRichTextLength(doc)).toBe('Hello world'.length + ' ok '.length);
  });
});
