import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';

import { CONTACT_INFORMATION, CONTACTS_DATA, SOCIAL_NETWORKS } from '../__mocks__/contacts';
import ContactsPageContent from './ContactsPageContent';
import {
  type ContactInformation,
  CONTACTS_ERROR,
  CONTACTS_LOADING,
  CONTACTS_VALIDATION_ERROR,
  INITIAL_CONTACT_INFORMATION,
  type SocialNetworkFormItem
} from '~/constants/contacts';

const mockUseContacts = jest.fn();
const mockUseUnsavedChanges = jest.fn();
const mockUpdateContacts = jest.fn();
const SAVE_BUTTON_LABEL = 'save contacts';
const CONTACT_INFORMATION_ID = 'contacts-page-content';
const CONTACT_NAME_INPUT_LABEL = 'contact name';
const LOCALIZED_FIELD_CHANGE_LABEL = 'change localized field';
const PLAIN_FIELD_CHANGE_LABEL = 'change plain field';
const LOCALIZED_FIELD_BLUR_LABEL = 'blur localized field';
const PLAIN_FIELD_BLUR_LABEL = 'blur plain field';
const SOCIAL_NETWORK_FIELD_CHANGE_LABEL = 'change social network field';
const SOCIAL_NETWORK_FIELD_BLUR_LABEL = 'blur social network field';
const EDIT_CONTACT_INFORMATION_LABEL = 'edit contact information';
const EDIT_CONTACT_EMAIL_LABEL = 'edit contact email';
const EDIT_SOCIAL_NETWORK_LABEL = 'edit social network';
const ADD_SOCIAL_NETWORK_LABEL = 'add social network';
const DELETE_SOCIAL_NETWORK_LABEL = 'delete social network';
const DUPLICATE_SOCIAL_NETWORKS_LABEL = 'duplicate social network links';
const MAKE_SOCIAL_NETWORKS_DISTINCT_LABEL = 'make social network links distinct';

jest.mock('~/shared/hooks/use-contacts/useContacts', () => ({ useContacts: () => mockUseContacts() }));
jest.mock('~/shared/hooks/use-unsaved-changes/useUnsavedChanges', () => ({
  useUnsavedChanges: (hasUnsavedChanges: boolean) => mockUseUnsavedChanges(hasUnsavedChanges)
}));
jest.mock('react-hot-toast', () => ({ __esModule: true, default: { error: jest.fn() } }));
jest.mock('~/shared/hooks/use-upsert-contacts/useUpsertContacts', () => {
  const actual = jest.requireActual('~/shared/hooks/use-upsert-contacts/useUpsertContacts');

  return {
    ...actual,
    useUpsertContacts: () => ({ updateContacts: mockUpdateContacts, loading: false })
  };
});
jest.mock('~/shared/components/content-page-layout/ContentPageLayout', () => ({
  __esModule: true,
  ContentPageLayout: ({ children, rightActions }: { children: React.ReactNode; rightActions: React.ReactNode }) => (
    <main>
      {rightActions}
      {children}
    </main>
  )
}));
jest.mock('~/ds-components/collapsible-block/CollapsibleBlock', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <section>{children}</section>
}));
jest.mock('~/shared/components/empty-state', () => ({
  __esModule: true,
  EmptyState: ({
    title,
    description,
    action
  }: {
    title: string;
    description: string;
    action?: { label: string; onClick: () => void };
  }) => (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      {action && <button onClick={action.onClick}>{action.label}</button>}
    </div>
  )
}));
jest.mock('./ContactsHeaderActions', () => ({
  __esModule: true,
  ContactsHeaderActions: ({ onSave, disabled }: { onSave: () => void; disabled: boolean }) => (
    <div>
      <button onClick={onSave} disabled={disabled}>{SAVE_BUTTON_LABEL}</button>
    </div>
  )
}));
jest.mock('./section-blocks/ContactInformationBlock', () => ({
  __esModule: true,
  ContactInformationBlock: ({
    data,
    onChange,
    errors,
    onFieldChange,
    onFieldBlur
  }: {
    data: ContactInformation;
    onChange: (data: ContactInformation) => void;
    errors?: Record<string, string>;
    onFieldChange?: (field: keyof ContactInformation, fieldLocale?: 'uk' | 'en') => void;
    onFieldBlur?: (field: keyof ContactInformation, fieldLocale?: 'uk' | 'en') => void;
  }) => (
    <div data-testid={CONTACT_INFORMATION_ID}>
      <input aria-label={CONTACT_NAME_INPUT_LABEL} value={data.foundationName.uk} readOnly />
      <input aria-label="English contact name" value={data.foundationName.en} readOnly />
      {errors && Object.keys(errors).length > 0 && <span data-testid="contact-errors">errors</span>}
      <button
        onClick={() =>
          onChange({
            ...data,
            foundationName: {
              ...data.foundationName,
              uk: data.foundationName.uk === 'Updated Foundation' ? CONTACT_INFORMATION.foundationName.uk : 'Updated Foundation'
            }
          })
        }
      >
        {EDIT_CONTACT_INFORMATION_LABEL}
      </button>
      <button
        onClick={() =>
          onChange({
            ...data,
            email: data.email.includes('@') ? 'not-an-email' : CONTACT_INFORMATION.email
          })
        }
      >
        {EDIT_CONTACT_EMAIL_LABEL}
      </button>
      <button onClick={() => onFieldChange?.('foundationName', 'uk')}>{LOCALIZED_FIELD_CHANGE_LABEL}</button>
      <button onClick={() => onFieldChange?.('email')}>{PLAIN_FIELD_CHANGE_LABEL}</button>
      <button onClick={() => onFieldBlur?.('foundationName', 'uk')}>{LOCALIZED_FIELD_BLUR_LABEL}</button>
      <button onClick={() => onFieldBlur?.('email')}>{PLAIN_FIELD_BLUR_LABEL}</button>
    </div>
  )
}));
jest.mock('./section-blocks/SocialNetworksBlock', () => ({
  __esModule: true,
  SocialNetworksBlock: ({
    items,
    onChange,
    onFieldChange,
    onFieldBlur
  }: {
    items: SocialNetworkFormItem[];
    onChange: (items: SocialNetworkFormItem[]) => void;
    onFieldChange?: (index: number) => void;
    onFieldBlur?: (index: number) => void;
  }) => (
    <div data-testid="social-networks">
      <button onClick={() => onFieldChange?.(0)}>{SOCIAL_NETWORK_FIELD_CHANGE_LABEL}</button>
      <button onClick={() => onFieldBlur?.(0)}>{SOCIAL_NETWORK_FIELD_BLUR_LABEL}</button>
      <button
        onClick={() =>
          onChange([
            ...items,
            { id: 20, platform: 'facebook', link: 'https://facebook.com/new' }
          ])
        }
      >
        {ADD_SOCIAL_NETWORK_LABEL}
      </button>
      <button
        onClick={() =>
          onChange(
            items.map((item, index) =>
              index === 0
                ? {
                  ...item,
                  link:
                      item.link === 'https://facebook.com/edited'
                        ? SOCIAL_NETWORKS[0].link
                        : 'https://facebook.com/edited'
                }
                : item
            )
          )
        }
      >
        {EDIT_SOCIAL_NETWORK_LABEL}
      </button>
      <button
        onClick={() =>
          onChange(
            items.map((item, index) => ({
              ...item,
              link:
                index === 0
                  ? 'https://instagram.com/example'
                  : index === 1
                    ? ' https://instagram.com/example '
                    : item.link
            }))
          )
        }
      >
        {DUPLICATE_SOCIAL_NETWORKS_LABEL}
      </button>
      <button
        onClick={() =>
          onChange(items.map((item, index) => (index === 1 ? { ...item, link: 'https://facebook.com/example' } : item)))
        }
      >
        {MAKE_SOCIAL_NETWORKS_DISTINCT_LABEL}
      </button>
      <button onClick={() => onChange(items.slice(1))}>{DELETE_SOCIAL_NETWORK_LABEL}</button>
      <button onClick={() => onChange(items.filter(({ id }) => id !== 20))}>remove added social network</button>
    </div>
  )
}));
const mockRefetch = jest.fn();

describe('ContactsPageContent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state', () => {
    mockUseContacts.mockReturnValue({ data: null, loading: true });
    render(<ContactsPageContent />);
    expect(screen.getByText(CONTACTS_LOADING.title)).toBeInTheDocument();
  });

  it('renders error state', () => {
    mockUseContacts.mockReturnValue({ data: null, loading: false });
    render(<ContactsPageContent />);
    expect(screen.getByText(CONTACTS_ERROR.title)).toBeInTheDocument();
    expect(screen.getByText(CONTACTS_ERROR.retryLabel)).toBeInTheDocument();
  });

  it('shows loading state when retry is clicked', async () => {
    mockUseContacts.mockReturnValue({ data: null, loading: false, refetch: mockRefetch });

    mockRefetch.mockImplementation(async () => {
      mockUseContacts.mockReturnValue({ data: null, loading: true, refetch: mockRefetch });
    });

    const { rerender } = render(<ContactsPageContent />);

    expect(screen.getByText(CONTACTS_ERROR.title)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: CONTACTS_ERROR.retryLabel }));

    await waitFor(() => {
      expect(mockRefetch).toHaveBeenCalledTimes(1);
    });

    rerender(<ContactsPageContent />);

    expect(screen.getByText(CONTACTS_LOADING.title)).toBeInTheDocument();
  });

  it('renders empty contact information fields when no contact information exists', () => {
    mockUseContacts.mockReturnValue({
      data: { ...CONTACTS_DATA, contactInformation: INITIAL_CONTACT_INFORMATION },
      loading: false
    });
    render(<ContactsPageContent />);

    expect(screen.getByRole('textbox', { name: CONTACT_NAME_INPUT_LABEL })).toHaveValue('');
  });

  it('disables saving when contacts match the saved data', () => {
    mockUseContacts.mockReturnValue({
      data: { ...CONTACTS_DATA, contactInformation: INITIAL_CONTACT_INFORMATION },
      loading: false
    });
    render(<ContactsPageContent />);

    expect(screen.getByRole('button', { name: SAVE_BUTTON_LABEL })).toBeDisabled();
    expect(mockUpdateContacts).not.toHaveBeenCalled();
  });

  it('prevents saving duplicate social network links and allows saving distinct links', async () => {
    mockUseContacts.mockReturnValue({ data: CONTACTS_DATA, loading: false });
    mockUpdateContacts.mockResolvedValue({ data: { updateContacts: CONTACTS_DATA } });
    render(<ContactsPageContent />);

    expect(screen.getByRole('button', { name: SAVE_BUTTON_LABEL })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: DUPLICATE_SOCIAL_NETWORKS_LABEL }));
    expect(screen.getByRole('button', { name: SAVE_BUTTON_LABEL })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: SAVE_BUTTON_LABEL }));

    expect(mockUpdateContacts).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith(CONTACTS_VALIDATION_ERROR);

    fireEvent.click(screen.getByRole('button', { name: MAKE_SOCIAL_NETWORKS_DISTINCT_LABEL }));
    fireEvent.click(screen.getByRole('button', { name: SAVE_BUTTON_LABEL }));

    await waitFor(() => {
      expect(mockUpdateContacts).toHaveBeenCalledWith({
        contactInformation: CONTACT_INFORMATION,
        socialNetworks: SOCIAL_NETWORKS.map((item, id) => ({
          ...item,
          id,
          link: id === 0 ? 'https://instagram.com/example' : 'https://facebook.com/example'
        }))
      });
    });
  });

  it('does not update contacts when validation fails', () => {
    mockUseContacts.mockReturnValue({ data: CONTACTS_DATA, loading: false });
    render(<ContactsPageContent />);

    fireEvent.click(screen.getByRole('button', { name: EDIT_CONTACT_EMAIL_LABEL }));
    fireEvent.click(screen.getByRole('button', { name: SAVE_BUTTON_LABEL }));

    expect(screen.getByTestId('contact-errors')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: SAVE_BUTTON_LABEL }));

    expect(mockUpdateContacts).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith(CONTACTS_VALIDATION_ERROR);
  });

  it('renders both language versions and saves the current data', async () => {
    mockUseContacts.mockReturnValue({ data: CONTACTS_DATA, loading: false });
    render(<ContactsPageContent />);

    expect(screen.getByRole('textbox', { name: CONTACT_NAME_INPUT_LABEL })).toHaveValue(CONTACT_INFORMATION.foundationName.uk);
    expect(screen.getByRole('textbox', { name: 'English contact name' })).toHaveValue(CONTACT_INFORMATION.foundationName.en);

    fireEvent.click(screen.getByRole('button', { name: EDIT_CONTACT_INFORMATION_LABEL }));

    fireEvent.click(screen.getByRole('button', { name: LOCALIZED_FIELD_CHANGE_LABEL }));
    fireEvent.click(screen.getByRole('button', { name: PLAIN_FIELD_CHANGE_LABEL }));
    fireEvent.click(screen.getByRole('button', { name: LOCALIZED_FIELD_BLUR_LABEL }));
    fireEvent.click(screen.getByRole('button', { name: PLAIN_FIELD_BLUR_LABEL }));
    fireEvent.click(screen.getByRole('button', { name: SOCIAL_NETWORK_FIELD_CHANGE_LABEL }));
    fireEvent.click(screen.getByRole('button', { name: SOCIAL_NETWORK_FIELD_BLUR_LABEL }));
    fireEvent.click(screen.getByRole('button', { name: SAVE_BUTTON_LABEL }));

    await waitFor(() => {
      expect(mockUpdateContacts).toHaveBeenCalledWith({
        contactInformation: {
          ...CONTACT_INFORMATION,
          foundationName: { ...CONTACT_INFORMATION.foundationName, uk: 'Updated Foundation' }
        },
        socialNetworks: SOCIAL_NETWORKS.map((item, id) => ({ ...item, id }))
      });
    });
  });

  it('saves contacts successfully and clears validation state', async () => {
    mockUseContacts.mockReturnValue({
      data: {
        ...CONTACTS_DATA,
        contactInformation: { ...CONTACT_INFORMATION, email: 'invalid-email' }
      },
      loading: false
    });
    mockUpdateContacts.mockResolvedValue({ data: { updateContacts: CONTACTS_DATA } });

    render(<ContactsPageContent />);

    fireEvent.click(screen.getByRole('button', { name: EDIT_CONTACT_EMAIL_LABEL }));
    fireEvent.click(screen.getByRole('button', { name: SAVE_BUTTON_LABEL }));

    await waitFor(() => {
      expect(screen.queryByTestId('contact-errors')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: SAVE_BUTTON_LABEL })).toBeDisabled();
    });
    expect(mockUpdateContacts).toHaveBeenCalledTimes(1);
  });

  it('keeps unsaved changes active after a failed save and clears them after reverting', async () => {
    mockUseContacts.mockReturnValue({ data: CONTACTS_DATA, loading: false });
    mockUpdateContacts.mockResolvedValue(null);
    render(<ContactsPageContent />);

    fireEvent.click(screen.getByRole('button', { name: EDIT_CONTACT_INFORMATION_LABEL }));
    expect(screen.getByRole('button', { name: SAVE_BUTTON_LABEL })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: SAVE_BUTTON_LABEL }));
    await waitFor(() => expect(mockUpdateContacts).toHaveBeenCalledTimes(1));
    expect(screen.getByRole('button', { name: SAVE_BUTTON_LABEL })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: EDIT_CONTACT_INFORMATION_LABEL }));
    expect(screen.getByRole('button', { name: SAVE_BUTTON_LABEL })).toBeDisabled();
  });

  it('tracks social network additions, edits, and deletions as unsaved changes', () => {
    mockUseContacts.mockReturnValue({ data: CONTACTS_DATA, loading: false });
    render(<ContactsPageContent />);

    fireEvent.click(screen.getByRole('button', { name: ADD_SOCIAL_NETWORK_LABEL }));
    expect(screen.getByRole('button', { name: SAVE_BUTTON_LABEL })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'remove added social network' }));
    expect(screen.getByRole('button', { name: SAVE_BUTTON_LABEL })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: EDIT_SOCIAL_NETWORK_LABEL }));
    expect(screen.getByRole('button', { name: SAVE_BUTTON_LABEL })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: EDIT_SOCIAL_NETWORK_LABEL }));
    expect(screen.getByRole('button', { name: SAVE_BUTTON_LABEL })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: DELETE_SOCIAL_NETWORK_LABEL }));
    expect(screen.getByRole('button', { name: SAVE_BUTTON_LABEL })).toBeEnabled();
  });
});
