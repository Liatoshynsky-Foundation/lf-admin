'use client';

import { Box, Typography } from '@mui/material';
import { useState } from 'react';

import { PartnerLogoField } from './PartnerLogoField';
import { styles } from './PartnersPageContent.styles';
import {
  getPartnerRecordTitle,
  PARTNER_ALT_FIELDS,
  PARTNER_ALT_MAX_LENGTH,
  PARTNER_FIELD_MESSAGES,
  PARTNER_FIELDS,
  type PartnerLocale
} from '~/constants/partners';
import { CustomTextField } from '~/ds-components/text-field/TextField';
import type { PartnerRecord } from '~/shared/hooks/use-partner-items/usePartnerItems';
import { getPartnerUrlError, normalizePartnerUrl, sanitizePartnerAlt } from '~/utils/partnerFields';

type PartnerRecordCardProps = Readonly<{
  record: PartnerRecord;
  index: number;
  onChange: (record: PartnerRecord) => void;
  showUrlErrors?: boolean;
  disabled?: boolean;
}>;

export const PartnerRecordCard = ({
  record,
  index,
  onChange,
  showUrlErrors = false,
  disabled = false
}: PartnerRecordCardProps) => {
  const [isUrlTouched, setIsUrlTouched] = useState(false);
  const urlError = isUrlTouched || showUrlErrors ? getPartnerUrlError(normalizePartnerUrl(record.url)) : null;

  const changeAlt = (locale: PartnerLocale, value: string) =>
    onChange({ ...record, alt: { ...record.alt, [locale]: value } });

  const getAltReminder = (locale: PartnerLocale) =>
    record.logo && !record.alt[locale].trim() ? PARTNER_FIELD_MESSAGES.altReminder[locale] : undefined;

  const handleUrlBlur = () => {
    setIsUrlTouched(true);
    const normalized = normalizePartnerUrl(record.url);
    if (normalized !== record.url) onChange({ ...record, url: normalized });
  };

  return (
    <Box sx={styles.record} data-testid="partner-record">
      <Typography variant="subtitle1" sx={styles.recordTitle}>
        {getPartnerRecordTitle(index)}
      </Typography>
      <PartnerLogoField
        logo={record.logo}
        alt={record.alt.uk || record.alt.en || getPartnerRecordTitle(index)}
        onChange={(logo) => onChange({ ...record, logo })}
        disabled={disabled}
      />
      <Box sx={styles.altFields}>
        {PARTNER_ALT_FIELDS.map(({ locale, label, placeholder }) => (
          <Box key={locale}>
            <CustomTextField
              label={label}
              placeholder={placeholder}
              value={record.alt[locale]}
              onChange={(event) => changeAlt(locale, sanitizePartnerAlt(event.target.value))}
              onBlur={() => changeAlt(locale, record.alt[locale].trim())}
              disabled={disabled}
              helperText={getAltReminder(locale)}
              multiline
              fullWidth
              slotProps={{ htmlInput: { maxLength: PARTNER_ALT_MAX_LENGTH }, inputLabel: { shrink: true } }}
            />
            <Typography variant="caption" sx={styles.charCounter}>
              {record.alt[locale].length}/{PARTNER_ALT_MAX_LENGTH}
            </Typography>
          </Box>
        ))}
      </Box>
      <CustomTextField
        label={PARTNER_FIELDS.url.label}
        placeholder={PARTNER_FIELDS.url.placeholder}
        value={record.url}
        onChange={(event) => onChange({ ...record, url: event.target.value })}
        onBlur={handleUrlBlur}
        disabled={disabled}
        error={Boolean(urlError)}
        helperText={urlError ?? undefined}
        fullWidth
        slotProps={{ inputLabel: { shrink: true } }}
      />
    </Box>
  );
};
