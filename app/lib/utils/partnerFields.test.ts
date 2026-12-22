import {
  arePartnerRecordsEqual,
  getPartnerUrlError,
  normalizePartnerUrl,
  sanitizePartnerAlt,
  trimPartnerRecord
} from './partnerFields';

const record = { id: '1', logo: '', alt: { uk: '', en: '' }, url: '' };

describe('partnerFields', () => {
  it('removes line breaks and cuts alt text to 250 characters', () => {
    expect(sanitizePartnerAlt('Line one\nline two\r\nend')).toBe('Line one line two end');
    expect(sanitizePartnerAlt('a'.repeat(300))).toHaveLength(250);
  });

  it.each([
    ['  example.org  ', 'https://example.org'],
    ['http://example.org', 'http://example.org'],
    ['example.org:8080/path', 'https://example.org:8080/path'],
    ['ftp://example.org', 'ftp://example.org'],
    ['   ', '']
  ])('normalizes "%s" to "%s"', (input, expected) => {
    expect(normalizePartnerUrl(input)).toBe(expected);
  });

  it.each([
    ['', null],
    ['https://example.org', null],
    [`https://example.org/${'a'.repeat(500)}`, 'Посилання не може перевищувати 500 символів.'],
    ['ftp://example.org', 'Введіть коректне посилання, наприклад https://example.org.'],
    ['https://not a url', 'Введіть коректне посилання, наприклад https://example.org.'],
    ['https://localhost', 'Введіть коректне посилання, наприклад https://example.org.']
  ])('returns the URL error for "%s"', (input, expected) => {
    expect(getPartnerUrlError(input)).toBe(expected);
  });

  it('trims alt text and URL before save', () => {
    expect(trimPartnerRecord({ ...record, alt: { uk: ' Лого ', en: ' Logo ' }, url: ' example.org ' })).toEqual({
      ...record,
      alt: { uk: 'Лого', en: 'Logo' },
      url: 'https://example.org'
    });
  });

  it('compares partner lists field by field', () => {
    expect(arePartnerRecordsEqual([record], [{ ...record }])).toBe(true);
    expect(arePartnerRecordsEqual([record], [{ ...record, url: 'https://a.org' }])).toBe(false);
    expect(arePartnerRecordsEqual([record], [])).toBe(false);
  });
});
