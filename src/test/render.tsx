import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider } from '../state/AppContext';
import { App } from '../components/App';

// Render the whole app. `url` is what the address bar shows when the page opens (e.g. an invite link).
export function renderApp(url = '/') {
  history.replaceState(null, '', url);
  const user = userEvent.setup();
  return { user, ...render(<AppProvider><App /></AppProvider>) };
}

export const stats = () => JSON.parse(localStorage.getItem('mivdak-d4-v1-stats') || '{"a":{}}');
