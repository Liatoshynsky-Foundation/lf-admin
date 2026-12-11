import { Box, Typography } from '@mui/material';

import { styles } from './FaqPageContent.styles';
import { FAQ_LANGUAGE_GROUPS, FAQ_QUESTION_MAX_LENGTH, getFaqRecordTitle } from '~/constants/faq';
import { CustomTextField } from '~/ds-components/text-field/TextField';
import { getRichTextLength } from '~/lib/utils/getRichTextLength';
import { CustomFormattingField } from '~/shared/components/custom-formatting-field/CustomFormattingField';
import type { FaqSaveItem } from '~/shared/hooks/use-save-faq-items/useSaveFaqItems';

type FaqRecordCardProps = Readonly<{
  record: FaqSaveItem;
  index: number;
  disabled: boolean;
  onChange: (record: FaqSaveItem) => void;
}>;

export const FaqRecordCard = ({ record, index, disabled, onChange }: FaqRecordCardProps) => (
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
            onChange={(event) =>
              onChange({
                ...record,
                question: { ...record.question, [locale]: event.target.value }
              })
            }
            multiline
            fullWidth
            disabled={disabled}
            slotProps={{
              htmlInput: { maxLength: FAQ_QUESTION_MAX_LENGTH },
              inputLabel: { shrink: true }
            }}
          />
          <CustomFormattingField
            label={answerLabel}
            value={record.answer[locale] ?? undefined}
            onChange={(value) =>
              onChange({
                ...record,
                answer: { ...record.answer, [locale]: getRichTextLength(value) === 0 ? null : value }
              })
            }
            editable={!disabled}
            allowLinks
            allowUnderline
            debounceChanges={false}
          />
        </Box>
      ))}
    </Box>
  </Box>
);
