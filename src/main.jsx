import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "./shared/theme/ThemeProvider";
import { FeedbackProvider } from "./shared/feedback/FeedbackProvider";
import App from "./App";
import "./shared/styles/tokens.css";
import "./shared/styles/base.css";
import "./shared/styles/page.css";
import "./shared/styles/boot.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <FeedbackProvider>
          <App />
        </FeedbackProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
