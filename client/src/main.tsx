import React from "react";
import ReactDOM from "react-dom/client";
import { AppDataProvider } from "./context/AppDataContext";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppDataProvider>
      <App />
    </AppDataProvider>
  </React.StrictMode>,
);
