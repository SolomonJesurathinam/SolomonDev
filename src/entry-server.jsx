import React from 'react';
import ReactDOMServer from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppContent } from './App';
import { SsrDataProvider } from './context/SsrDataContext';

export function render(url, initialData = {}) {
  return ReactDOMServer.renderToString(
    <SsrDataProvider value={initialData}>
      <StaticRouter location={url}>
        <AppContent />
      </StaticRouter>
    </SsrDataProvider>
  );
}
