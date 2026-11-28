import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import "./styles/index.css";

gsap.registerPlugin(ScrollTrigger);

const mobileQuery = window.matchMedia("(max-width: 1279.98px)");
const configureScroll = () => {
  if (mobileQuery.matches) ScrollTrigger.config({ ignoreMobileResize: true });
};
configureScroll();

/* Telegram’s in-app browser resizes the page while its own bar hides.
   vh/svh then change and the tall blocks jump. Measure once and keep
   those pixels until the phone actually turns. */
function viewportPx(unit) {
  const probe = document.createElement("div");
  probe.style.cssText = `position:absolute;left:0;top:0;height:${unit};width:0;visibility:hidden;pointer-events:none;`;
  document.documentElement.appendChild(probe);
  const height = probe.offsetHeight;
  probe.remove();
  return height;
}

function lockViewportUnits() {
  const root = document.documentElement;
  if (!mobileQuery.matches) {
    root.style.removeProperty("--app-h");
    root.style.removeProperty("--app-svh");
    root.style.removeProperty("--app-dvh");
    root.style.removeProperty("--app-lvh");
    return;
  }
  const large = viewportPx("100vh");
  const small = viewportPx("100svh");
  const dynamic = viewportPx("100dvh");
  const seen = Math.max(
    viewportPx("100lvh") || 0,
    large || 0,
    Math.round(window.visualViewport?.height || 0),
    Math.round(window.innerHeight || 0),
  );
  let screenH = Math.round(window.screen?.height || 0);
  if (!seen || screenH > seen * 1.25) screenH = 0;
  const tall = Math.max(seen, screenH);
  if (large) root.style.setProperty("--app-h", `${large}px`);
  if (small) root.style.setProperty("--app-svh", `${small}px`);
  if (dynamic) root.style.setProperty("--app-dvh", `${dynamic}px`);
  if (tall) root.style.setProperty("--app-lvh", `${tall}px`);
}

lockViewportUnits();
mobileQuery.addEventListener("change", () => {
  ScrollTrigger.config({ ignoreMobileResize: mobileQuery.matches });
  lockViewportUnits();
  ScrollTrigger.refresh();
});
window.addEventListener("orientationchange", () => {
  window.setTimeout(() => {
    lockViewportUnits();
    ScrollTrigger.refresh();
  }, 180);
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary name="app">
      <App />
    </ErrorBoundary>
  </StrictMode>
);
