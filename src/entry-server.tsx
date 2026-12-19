import { StrictMode } from "react";
import { renderToReadableStream } from "react-dom/server";
import App from "./App";

/**
 * Renders any route to complete static HTML (awaiting all React.lazy Suspense boundaries)
 * so Vite's post-build prerenderer produces DOM that matches client hydrateRoot() 1:1.
 */
export async function renderRoute(path: string): Promise<string> {
  const stream = await renderToReadableStream(
    <StrictMode>
      <App initialPath={path} />
    </StrictMode>,
  );
  await stream.allReady;
  return new Response(stream).text();
}
