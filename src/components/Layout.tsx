import React from 'react';
import { Sidebar } from '@/components/Sidebar';
import { StoreProvider } from '@/lib/store';

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </StoreProvider>
  );
}
