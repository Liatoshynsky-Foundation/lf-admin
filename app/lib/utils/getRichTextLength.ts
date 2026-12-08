import type { JSONContent } from '@tiptap/core';

export const getRichTextLength = (content?: JSONContent | null): number => {
  if (!content) return 0;

  const ownLength = typeof content.text === 'string' ? content.text.length : 0;
  const children = Array.isArray(content.content) ? content.content : [];

  return children.reduce((total, child) => total + getRichTextLength(child), ownLength);
};
