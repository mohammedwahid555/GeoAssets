import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { LangProvider } from './shared/i18n/LangContext';
import { AuthProvider } from './features/auth/AuthContext';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode><LangProvider><AuthProvider><BrowserRouter><App /></BrowserRouter></AuthProvider></LangProvider></StrictMode>,
);
