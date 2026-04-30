import React from 'react';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <main className="flex-1 max-w-7xl mx-auto w-full p-6">
        {children}
      </main>
      <footer className="bg-gray-200 text-center py-2 text-sm">
        © Finance App – {new Date().getFullYear()}
      </footer>
    </div>
  );
}
