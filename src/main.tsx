import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AppDataProvider, type PublicSnapshot } from './context/AppDataContext';
import { ThreePreferencesProvider } from './context/ThreePreferencesContext';
import {
  SEED_INSIGHTS,
  SEED_INSTITUTIONS,
  SEED_JOBS,
  SEED_MEDIA,
  SEED_PROJECTS,
  SEED_SOLUTIONS,
} from './content/seedData';
import './index.css';

declare global {
  interface Window {
    __INITIAL_STATE__?: PublicSnapshot;
  }
}

const fallbackSnapshot: PublicSnapshot = {
  institutions: SEED_INSTITUTIONS,
  solutions: SEED_SOLUTIONS,
  projects: SEED_PROJECTS,
  insights: SEED_INSIGHTS,
  jobs: SEED_JOBS,
  publishedContent: [],
  media: SEED_MEDIA,
  settings: {
    companyApprovalMode: 'preview_concept',
    liveFormsEnabled: false,
  },
};

const initialSnapshot = window.__INITIAL_STATE__ ?? fallbackSnapshot;
const rootEl = document.getElementById('root')!;

const appTree = (
  <BrowserRouter>
    <ThreePreferencesProvider>
      <AppDataProvider initialSnapshot={initialSnapshot}>
        <App />
      </AppDataProvider>
    </ThreePreferencesProvider>
  </BrowserRouter>
);

if (rootEl.innerHTML.trim().length > 0 && window.__INITIAL_STATE__) {
  hydrateRoot(rootEl, appTree);
} else {
  createRoot(rootEl).render(appTree);
}
