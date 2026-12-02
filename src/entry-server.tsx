import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App, { resolveRouteSeoAndStatus } from './App';
import { AppDataProvider, type PublicSnapshot } from './context/AppDataContext';
import { ThreePreferencesProvider } from './context/ThreePreferencesContext';
import type { RouteSeoMeta } from './lib/seo';

export function renderApp(
  url: string,
  initialSnapshot: PublicSnapshot,
  baseUrl: string
): { html: string; status: 200 | 404; seo: RouteSeoMeta } {
  const { status, seo } = resolveRouteSeoAndStatus(url, initialSnapshot, baseUrl);
  const html = renderToString(
    <StaticRouter location={url}>
      <ThreePreferencesProvider>
        <AppDataProvider initialSnapshot={initialSnapshot}>
          <App />
        </AppDataProvider>
      </ThreePreferencesProvider>
    </StaticRouter>
  );
  return { html, status, seo };
}
