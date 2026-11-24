type RendererUrlInput = {
  // A `screen` makes the renderer open that popup; without one it is the main window.
  screen?: string;
  params?: Record<string, string | number | boolean | undefined>;
};

const rendererBaseUrl = "http://localhost:5173";

export const buildRendererUrl = ({
  screen,
  params = {},
}: RendererUrlInput = {}) => {
  const searchParams = new URLSearchParams();

  if (screen) {
    searchParams.set("screen", screen);
  }

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();
  return query ? `${rendererBaseUrl}?${query}` : rendererBaseUrl;
};
