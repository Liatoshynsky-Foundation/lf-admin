import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import React from 'react';

import WorksTabPage from './page';

const mockNotFound = jest.fn(() => {
  throw new Error('notFound');
});

jest.mock('next/navigation', () => ({
  notFound: () => mockNotFound()
}));

jest.mock('../page.styles', () => ({
  styles: {
    pageContainer: {
      padding: 2
    }
  }
}));

jest.mock('../WorksPageContent', () => ({
  WorksPageContent: ({ activeTab }: { activeTab: string }) => <div data-testid="works-page-content">{activeTab}</div>
}));

describe('WorksTabPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it.each(['op', 'sineop'])('renders the page content for the supported "%s" tab', async (tab) => {
    const result = await WorksTabPage({ params: Promise.resolve({ tab }) });

    render(result as React.ReactElement);

    expect(mockNotFound).not.toHaveBeenCalled();
    expect(screen.getByTestId('works-page-content')).toHaveTextContent(tab);
  });

  it('calls notFound for the removed "compositions" tab', async () => {
    await expect(WorksTabPage({ params: Promise.resolve({ tab: 'compositions' }) })).rejects.toThrow('notFound');
  });

  it('calls notFound for an unsupported tab', async () => {
    await expect(WorksTabPage({ params: Promise.resolve({ tab: 'unknown' }) })).rejects.toThrow('notFound');

    expect(mockNotFound).toHaveBeenCalledTimes(1);
  });
});
