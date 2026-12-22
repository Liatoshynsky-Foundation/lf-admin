import { PARTNER_ALT_MAX_LENGTH, PARTNER_FIELD_MESSAGES, PARTNER_URL_MAX_LENGTH } from '~/constants/partners';
import type { PartnerRecord } from '~/shared/hooks/use-partner-items/usePartnerItems';

const LINE_BREAKS = /[\r\n]+/g;
const HAS_SCHEME = /^[a-z][a-z\d+.-]*:(?!\d)/i;

export const sanitizePartnerAlt = (value: string) =>
  value.replace(LINE_BREAKS, ' ').slice(0, PARTNER_ALT_MAX_LENGTH);

export const normalizePartnerUrl = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed || HAS_SCHEME.test(trimmed)) return trimmed;

  return `https://${trimmed}`;
};

const isValidHttpUrl = (value: string) => {
  try {
    const { protocol, hostname } = new URL(value);
    return (protocol === 'http:' || protocol === 'https:') && hostname.includes('.');
  } catch {
    return false;
  }
};

export const getPartnerUrlError = (value: string): string | null => {
  if (!value) return null;
  if (value.length > PARTNER_URL_MAX_LENGTH) return PARTNER_FIELD_MESSAGES.urlTooLong;
  if (!isValidHttpUrl(value)) return PARTNER_FIELD_MESSAGES.urlInvalid;

  return null;
};

export const trimPartnerRecord = (record: PartnerRecord): PartnerRecord => ({
  ...record,
  alt: { uk: record.alt.uk.trim(), en: record.alt.en.trim() },
  url: normalizePartnerUrl(record.url)
});

export const arePartnerRecordsEqual = (left: PartnerRecord[], right: PartnerRecord[]) =>
  left.length === right.length &&
  left.every((item, index) => {
    const other = right[index];

    return (
      item.id === other.id &&
      item.logo === other.logo &&
      item.alt.uk === other.alt.uk &&
      item.alt.en === other.alt.en &&
      item.url === other.url
    );
  });
  