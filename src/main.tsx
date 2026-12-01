import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './shared/styles/utilities.scss';
import './shared/styles/colors.scss';
import './shared/styles/fonts.scss';
import './app/styles.css';
import { ToastProvider } from './shared/components';
import { App } from './app/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </StrictMode>,
);
