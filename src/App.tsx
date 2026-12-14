import { useEffect } from "react";
import { boot } from "./js/main.js";

/**
 * The Maalkin_s site is plain HTML (index.html) + CSS (src/css) + vanilla ES modules (src/js).
 * This component is only the Vite entry point: it starts the vanilla app once the page is mounted
 * and renders nothing itself.
 */
export default function App() {
  useEffect(() => {
    boot();
  }, []);
  return null;
}
