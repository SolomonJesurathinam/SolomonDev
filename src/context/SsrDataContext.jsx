import React, { createContext, useContext } from 'react';

function getDefaultSsrData() {
  if (typeof window !== 'undefined' && window.__SSR_DATA__) {
    return window.__SSR_DATA__;
  }
  return { blogPosts: [] };
}

const SsrDataContext = createContext(null);

export function SsrDataProvider({ value, children }) {
  return <SsrDataContext.Provider value={value}>{children}</SsrDataContext.Provider>;
}

export function useSsrData() {
  const ctx = useContext(SsrDataContext);
  if (ctx) return ctx;
  return getDefaultSsrData();
}
