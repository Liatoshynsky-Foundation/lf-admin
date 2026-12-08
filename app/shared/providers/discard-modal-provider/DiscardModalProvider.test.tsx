import { fireEvent, render, screen } from '@testing-library/react';

import DiscardModalProvider from './DiscardModalProvider';
import { BACK_NAVIGATION } from '~/constants/navigation';
import { useStore } from '~/store';

const pushMock = jest.fn();
const backMock = jest.fn();
const setPendingNavigation = jest.fn();
const setDiscardModalOpen = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
    back: backMock
  })
}));

jest.mock('~/store', () => ({
  useStore: jest.fn()
}));

interface MockModalProps {
  readonly open: boolean;
  readonly handleClose: () => void;
  readonly handleSubmit: () => void;
}

jest.mock('~/shared/components/design-system/discard-changes-modal/DiscardChangesModal', () => ({
  __esModule: true,
  default: ({ open, handleClose, handleSubmit }: MockModalProps) =>
    open ? (
      <div>
        <div>Скасувати зміни?</div>
        <div>Усі внесені зміни буде втрачено. Ви впевнені, що хочете вийти без збереження?</div>
        <button onClick={handleClose}>Повернутись</button>
        <button onClick={handleSubmit}>Скасувати зміни</button>
      </div>
    ) : null
}));

describe('DiscardModalProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const setupStoreMock = (pendingNavigation: string | null, isDiscardModalOpen: boolean) => {
    (useStore as unknown as jest.Mock).mockImplementation((selector: (state: unknown) => unknown) =>
      selector({
        pendingNavigation,
        isDiscardModalOpen,
        setPendingNavigation,
        setDiscardModalOpen
      })
    );
  };

  it('should render children', () => {
    setupStoreMock('/target-page', false);

    render(
      <DiscardModalProvider>
        <div data-testid="child">Hello</div>
      </DiscardModalProvider>
    );

    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('should open modal when discard modal state is true', () => {
    setupStoreMock('/target-page', true);

    render(
      <DiscardModalProvider>
        <div>child</div>
      </DiscardModalProvider>
    );

    expect(screen.getByRole('button', { name: 'Повернутись' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Скасувати зміни' })).toBeInTheDocument();
  });

  it('should clear navigation state when cancel is clicked', () => {
    setupStoreMock('/target-page', true);

    render(
      <DiscardModalProvider>
        <div>child</div>
      </DiscardModalProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Повернутись' }));

    expect(setPendingNavigation).toHaveBeenCalledWith(null);
    expect(setDiscardModalOpen).toHaveBeenCalledWith(false);
  });

  it('should navigate to pending path when confirm is clicked', () => {
    setupStoreMock('/target-page', true);

    render(
      <DiscardModalProvider>
        <div>child</div>
      </DiscardModalProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Скасувати зміни' }));

    expect(pushMock).toHaveBeenCalledWith('/target-page');
    expect(setPendingNavigation).toHaveBeenCalledWith(null);
    expect(setDiscardModalOpen).toHaveBeenCalledWith(false);
  });

  it('should call router.back() when pendingNavigation is BACK_NAVIGATION', () => {
    setupStoreMock(BACK_NAVIGATION, true);

    render(
      <DiscardModalProvider>
        <div>child</div>
      </DiscardModalProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Скасувати зміни' }));

    expect(backMock).toHaveBeenCalledTimes(1);
    expect(setPendingNavigation).toHaveBeenCalledWith(null);
    expect(setDiscardModalOpen).toHaveBeenCalledWith(false);
  });

  it('should only close modal on confirm if pendingNavigation is missing', () => {
    setupStoreMock(null, true);

    render(
      <DiscardModalProvider>
        <div>child</div>
      </DiscardModalProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Скасувати зміни' }));

    expect(pushMock).not.toHaveBeenCalled();
    expect(backMock).not.toHaveBeenCalled();
    expect(setPendingNavigation).not.toHaveBeenCalledWith(null);
    expect(setDiscardModalOpen).not.toHaveBeenCalledWith(false);
    expect(screen.queryByRole('button', { name: 'Скасувати зміни' })).not.toBeInTheDocument();
  });

  it('should use the standard discard changes copy', () => {
    setupStoreMock('/target-page', true);

    render(
      <DiscardModalProvider>
        <div>child</div>
      </DiscardModalProvider>
    );

    expect(
      screen.getByText('Скасувати зміни?')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Усі внесені зміни буде втрачено. Ви впевнені, що хочете вийти без збереження?')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Повернутись' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Скасувати зміни' })).toBeInTheDocument();
  });
});
