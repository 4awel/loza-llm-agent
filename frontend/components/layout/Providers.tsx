'use client';
import { useState } from 'react';
import { Provider } from 'react-redux';
import { createStore } from '@/store/hooks';
export function Providers({ children }: { children: React.ReactNode }) {
  const [store] = useState(createStore);
  return <Provider store={store}>{children}</Provider>;
}
