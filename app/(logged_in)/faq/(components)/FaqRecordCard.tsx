import { Box, IconButton, Typography } from '@mui/material';
import type { ReactNode } from 'react';

import { styles } from './FaqPageContent.styles';
import {
  FAQ_ANSWER_MAX_LENGTH,
  FAQ_LANGUAGE_GROUPS,
  FAQ_QUESTION_MAX_LENGTH,
  getFaqDeleteLabel,
  getFaqRecordTitle
} from '~/constants/faq';
import { CustomTextField } from '~/ds-components/text-field/TextField';
import { getRichTextLength } from '~/lib/utils/getRichTextLength';
import TrashIcon from '~/public/icons/trash.svg';
import { CustomFormattingField } from '~/shared/components/custom-formatting-field/CustomFormattingField';
import type { FaqSaveItem } from '~/shared/hooks/use-save-faq-items/useSaveFaqItems';

type FaqRecordCardProps = Readonly<{
  record: FaqSaveItem;
  index: number;
  disabled: boolean;
  dragHandle?: ReactNode;
  onChange: (record: FaqSaveItem) => void;
  onDelete: () => void;
}>;

export const FaqRecordCard = ({ record, index, disabled, dragHandle, onChange, onDelete }: FaqRecordCardProps) => (
  <Box sx={styles.record} data-testid="faq-record">
    <Box sx={styles.recordHeader}>
      {dragHandle}
      <Typography variant="subtitle1" sx={styles.recordTitle}>
        {getFaqRecordTitle(index)}
      </Typography>
      <IconButton aria-label={getFaqDeleteLabel(index)} onClick={onDelete} disabled={disabled}>
        <TrashIcon width={20} height={22} />
      </IconButton>
    </Box>
    <Box sx={styles.languages}>
      {FAQ_LANGUAGE_GROUPS.map(({ locale, title, questionLabel, questionPlaceholder, answerLabel }) => (
        <Box key={locale} sx={styles.languageGroup} data-testid={`faq-record-${locale}`}>
          <Typography variant="subtitle1" sx={styles.languageTitle}>
            {title}
          </Typography>
          <Box>
            <CustomTextField
              label={questionLabel}
              placeholder={questionPlaceholder}
              value={record.question[locale]}
              onChange={(event) =>
                onChange({
                  ...record,
                  question: {
                    ...record.question,
                    [locale]: event.target.value.slice(0, FAQ_QUESTION_MAX_LENGTH)
                  }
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
            <Typography variant="caption" sx={styles.charCounter}>
              {record.question[locale].length}/{FAQ_QUESTION_MAX_LENGTH}
            </Typography>
          </Box>
          <Box>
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
              maxLength={FAQ_ANSWER_MAX_LENGTH}
            />
            <Typography variant="caption" sx={styles.charCounter}>
              {getRichTextLength(record.answer[locale])}/{FAQ_ANSWER_MAX_LENGTH}
            </Typography>
          </Box>
        </Box>
      ))}
    </Box>
  </Box>
);
