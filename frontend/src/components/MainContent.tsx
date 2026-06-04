/** Responsive padding for main area (sidebar + copilot). */
export function MainContent({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen p-4 pb-20 md:p-8 md:pb-8 lg:pr-4">{children}</div>
  );
}
