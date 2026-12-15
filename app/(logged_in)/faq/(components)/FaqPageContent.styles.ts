export const styles = {
  description: {
    color: 'text.secondary',
    mb: '24px'
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  addAction: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: '8px',
    mt: '24px'
  },
  record: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    p: '24px',
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: '16px'
  },
  recordHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px'
  },
  recordTitle: {
    fontWeight: 600
  },
  languages: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
    gap: '24px'
  },
  languageGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    minWidth: 0
  },
  languageTitle: {
    fontWeight: 600
  },
  charCounter: {
    display: 'block',
    textAlign: 'right',
    mt: '4px',
    color: 'text.secondary'
  }
};
