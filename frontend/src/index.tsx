import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import LoadingScreen from "./components/LoadingScreen";
import { ErrorBoundary } from "./components/ErrorBoundary";

const isPopupWindow = new URLSearchParams(window.location.search).has("screen");

// loads either popup window with path param or mainwindow directly
const Root = isPopupWindow
  ? lazy(() => import("./windows/PopupWindow"))
  : lazy(() => import("./main-window/MainWindow"));

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <Suspense fallback={<LoadingScreen />}>
        <Root />
      </Suspense>
    </ErrorBoundary>
  </StrictMode>,
);
