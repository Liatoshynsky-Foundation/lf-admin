import { Box } from '@mui/material';
import { memo } from 'react';

import { BiographyItemEditor } from './BiographyItemEditor';
import { BiographyTextField } from './BiographyTextField';
import { itemErrorPrefix, yearErrorKey } from './biographyValidation';
import CollapsibleBlock from '~/ds-components/collapsible-block/CollapsibleBlock';
import type { BiographyItem, BiographyYear } from '~/types/store/pages/biography';

interface BiographyYearSectionProps {
  section: BiographyYear;
  sectionIndex: number;
  locale: 'uk' | 'en';
  errors: Set<string>;
  onYearTitleChange: (sectionIndex: number, value: string) => void;
  onItemChange: (sectionIndex: number, itemIndex: number, item: BiographyItem) => void;
}

const YEAR_REQUIRED_MESSAGE = 'Рік не може бути порожнім';

export const BiographyYearSection = memo(function BiographyYearSection({
  section,
  sectionIndex,
  locale,
  errors,
  onYearTitleChange,
  onItemChange
}: BiographyYearSectionProps) {
  return (
    <CollapsibleBlock title={section.yearTitle?.trim() || 'Секція без року'}>
      <Box display="flex" flexDirection="column" gap="32px">
        <BiographyTextField
          title="Рік на фоні"
          label="Рік"
          multiline={false}
          value={section.yearTitle}
          errorMessage={errors.has(yearErrorKey(sectionIndex)) ? YEAR_REQUIRED_MESSAGE : undefined}
          onChange={(value) => onYearTitleChange(sectionIndex, value)}
        />
        {section.items.map((item, itemIndex) => (
          <BiographyItemEditor
            key={itemIndex}
            item={item}
            errorPrefix={itemErrorPrefix(sectionIndex, itemIndex)}
            locale={locale}
            errors={errors}
            onChange={(next) => onItemChange(sectionIndex, itemIndex, next)}
          />
        ))}
      </Box>
    </CollapsibleBlock>
  );
});
