import { ViewTransition } from "react";

/**
 * Cross-fade between routes using React's <ViewTransition> (Next.js 16 / React 19.3).
 * Wrap each page's content; layouts persist so enter/exit only fire per page.
 * Browsers without the View Transitions API simply navigate without animating.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
