import { CustomTextField } from '~/shared/components/design-system/text-field/TextField';

interface BiographyTextFieldProps {
  title: string;
  label: string;
  value: string | null | undefined;
  onChange: (value: string) => void;
  errorMessage?: string;
  hint?: string;
  multiline?: boolean;
}

const AUTO_HEIGHT_SX = {
  '& .MuiInputBase-root': {
    height: 'auto',
    padding: '12px 16px'
  }
};

export const BiographyTextField = ({
  title,
  label,
  value,
  onChange,
  errorMessage,
  hint,
  multiline = true
}: BiographyTextFieldProps) => (
  <CustomTextField
    title={title}
    label={label}
    value={value ?? ''}
    multiline={multiline}
    fullWidth
    sx={AUTO_HEIGHT_SX}
    error={Boolean(errorMessage)}
    helperText={errorMessage ?? hint}
    onChange={(event) => onChange(event.target.value)}
  />
);
