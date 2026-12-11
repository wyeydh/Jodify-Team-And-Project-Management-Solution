import { createContext, useContext, useState, useCallback } from 'react';
import GlobalLoader from '../components/ui/GlobalLoader';

const LoadingContext = createContext({
  isLoading: false,
  showLoading: () => {},
  hideLoading: () => {},
  loadingMessage: 'Loading JODIFY...',
});

export function LoadingProvider({ children }) {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Loading JODIFY...');
  const [loadingSubtext, setLoadingSubtext] = useState('Preparing your workspace & security tokens');
  const [loadingPercent, setLoadingPercent] = useState(null);

  const showLoading = useCallback((message = 'Loading JODIFY...', subtext = '', percent = null) => {
    setLoadingMessage(message);
    setLoadingSubtext(subtext);
    setLoadingPercent(percent);
    setIsLoading(true);
  }, []);

  const hideLoading = useCallback(() => {
    setIsLoading(false);
    setLoadingPercent(null);
  }, []);

  return (
    <LoadingContext.Provider value={{ isLoading, showLoading, hideLoading, loadingMessage, loadingSubtext, loadingPercent }}>
      {children}
      <GlobalLoader show={isLoading} message={loadingMessage} subtext={loadingSubtext} percentage={loadingPercent} fullScreen={true} />
    </LoadingContext.Provider>
  );
}

export function useLoading() {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error('useLoading must be used within a LoadingProvider');
  }
  return context;
}
