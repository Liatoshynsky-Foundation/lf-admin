import { render, screen } from '@testing-library/react';

import FaqPage from './page';

jest.mock('./(components)/FaqPageContent', () => ({
  __esModule: true,
  default: () => <div data-testid="faq-page-content" />
}));

describe('FaqPage', () => {
  it('renders the FAQ page content', () => {
    render(<FaqPage />);

    expect(screen.getByTestId('faq-page-content')).toBeInTheDocument();
  });
});
