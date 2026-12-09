import { Box, Typography } from '@mui/material';

import { styles } from './FaqPageContent.styles';
import { FAQ_LANGUAGE_GROUPS, getFaqRecordTitle } from '~/constants/faq';
import { CustomTextField } from '~/ds-components/text-field/TextField';
import { CustomFormattingField } from '~/shared/components/custom-formatting-field/CustomFormattingField';
import type { FaqRecord } from '~/shared/hooks/use-faq-items/useFaqItems';

type FaqRecordCardProps = Readonly<{
  record: FaqRecord;
  index: number;
}>;

const noop = () => undefined;

export const FaqRecordCard = ({ record, index }: FaqRecordCardProps) => (
  <Box sx={styles.record} data-testid="faq-record">
    <Typography variant="subtitle1" sx={styles.recordTitle}>
      {getFaqRecordTitle(index)}
    </Typography>
    <Box sx={styles.languages}>
      {FAQ_LANGUAGE_GROUPS.map(({ locale, title, questionLabel, questionPlaceholder, answerLabel }) => (
        <Box key={locale} sx={styles.languageGroup} data-testid={`faq-record-${locale}`}>
          <Typography variant="subtitle1" sx={styles.languageTitle}>
            {title}
          </Typography>
          <CustomTextField
            label={questionLabel}
            placeholder={questionPlaceholder}
            value={record.question[locale]}
            multiline
            fullWidth
            slotProps={{ input: { readOnly: true }, inputLabel: { shrink: true } }}
          />
          <CustomFormattingField
            label={answerLabel}
            value={record.answer[locale] ?? undefined}
            onChange={noop}
            editable={false}
            allowLinks
            allowUnderline
          />
        </Box>
      ))}
    </Box>
  </Box>
);
