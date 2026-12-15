import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ACCENTS, DEFAULT_ACCENT, type Accent } from './config';
import './styles/tokens.css';
import './styles/app.css';

// ?accent=lagoon|meadow|dusk switches the gradient for review.
const pick = new URLSearchParams(location.search).get('accent');
document.documentElement.dataset.accent = pick && pick in ACCENTS ? (pick as Accent) : DEFAULT_ACCENT;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
