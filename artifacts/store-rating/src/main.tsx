import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { setupFetchInterceptor } from "./utils/api-setup";
import App from "./App.tsx";
import "./index.css";

// Setup global fetch interceptor to inject auth tokens automatically
setupFetchInterceptor();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
