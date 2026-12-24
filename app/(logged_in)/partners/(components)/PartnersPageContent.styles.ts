export const styles = {
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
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
  recordTitle: {
    fontWeight: 600
  },
  logoField: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  logoPreview: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '200px',
    height: '120px',
    p: '8px',
    border: '1px dashed',
    borderColor: 'divider',
    borderRadius: '8px',
    color: 'text.secondary',
    textAlign: 'center'
  },
  logoImage: {
    maxWidth: '100%',
    maxHeight: '100%',
    objectFit: 'contain'
  },
  logoButton: {
    alignSelf: 'flex-start'
  },
  charCounter: {
    display: 'block',
    mt: '4px',
    textAlign: 'right',
    color: 'text.secondary'
  },
  altFields: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
    gap: '24px'
  }
};
