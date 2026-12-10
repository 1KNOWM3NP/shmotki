import '@fontsource/fira-sans-extra-condensed/cyrillic-700.css';
import '@fontsource/fira-sans-extra-condensed/latin-700.css';
import '@fontsource/onest/cyrillic-400.css';
import '@fontsource/onest/cyrillic-500.css';
import '@fontsource/onest/latin-400.css';
import '@fontsource/onest/latin-500.css';
import { createRoot } from 'react-dom/client';
import './styles/app.css';
import './styles/screens.css';
import { App } from './ui/App';
import { ErrorBoundary } from './ui/ErrorBoundary';

createRoot(document.getElementById('root')!).render(<ErrorBoundary><App /></ErrorBoundary>);
