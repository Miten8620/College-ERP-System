import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// At the top of index.js or main.jsx
import "@fontsource/inter"; // Standard UI font
import "@fontsource/poppins/700.css"; // Bold Heading font
import App from "./App.jsx";

import "bootstrap/dist/css/bootstrap.min.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
