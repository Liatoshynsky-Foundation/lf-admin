import { Box, Typography } from '@mui/material';

import { styles } from './PartnersPageContent.styles';
import { getPartnerRecordTitle, PARTNER_ALT_FIELDS, PARTNER_FIELDS } from '~/constants/partners';
import { CustomTextField } from '~/ds-components/text-field/TextField';
import type { PartnerRecord } from '~/shared/hooks/use-partner-items/usePartnerItems';

type PartnerRecordCardProps = Readonly<{
  record: PartnerRecord;
  index: number;
}>;

const readOnlySlotProps = { input: { readOnly: true }, inputLabel: { shrink: true } };

export const PartnerRecordCard = ({ record, index }: PartnerRecordCardProps) => (
  <Box sx={styles.record} data-testid="partner-record">
    <Typography variant="subtitle1" sx={styles.recordTitle}>
      {getPartnerRecordTitle(index)}
    </Typography>
    <Box sx={styles.logoField}>
      <Typography variant="body2">{PARTNER_FIELDS.logo.label}</Typography>
      <Box sx={styles.logoPreview}>
        {record.logo ? (
          <Box
            component="img"
            src={record.logo}
            alt={record.alt.uk || record.alt.en || getPartnerRecordTitle(index)}
            sx={styles.logoImage}
          />
        ) : (
          <Typography variant="body2">{PARTNER_FIELDS.logo.placeholder}</Typography>
        )}
      </Box>
    </Box>
    <Box sx={styles.altFields}>
      {PARTNER_ALT_FIELDS.map(({ locale, label, placeholder }) => (
        <CustomTextField
          key={locale}
          label={label}
          placeholder={placeholder}
          value={record.alt[locale]}
          multiline
          fullWidth
          slotProps={readOnlySlotProps}
        />
      ))}
    </Box>
    <CustomTextField
      label={PARTNER_FIELDS.url.label}
      placeholder={PARTNER_FIELDS.url.placeholder}
      value={record.url}
      fullWidth
      slotProps={readOnlySlotProps}
    />
  </Box>
);
