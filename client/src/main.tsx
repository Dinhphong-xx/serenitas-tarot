// Standalone entry point (adapted from the artifact's client/src/main.tsx).
// Adaptations vs the artifact:
// - The Hatch SDK QueryClient (`spaceQueryClient`) is replaced by a plain
//   `new QueryClient()` from @tanstack/react-query.
// - The SDK host element `[data-generated-space-root]` is replaced by a
//   plain `<div id="root">` in index.html.
// - KEPT exactly: the `<div className="hatch-space-root"
//   data-hatch-space-root>` wrapper — theme.css paints the night-sky
//   background on `.hatch-space-root[data-hatch-space-root]`, and the
//   safe-area/viewport rules select on it too. Dropping either breaks
//   layout silently.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./theme.css";

const queryClient = new QueryClient();

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("missing root element");
}

createRoot(rootEl).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <div className="hatch-space-root" data-hatch-space-root>
        <App />
      </div>
    </QueryClientProvider>
  </StrictMode>,
);
