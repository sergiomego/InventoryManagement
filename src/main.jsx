import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { storage } from "./storage.js";

// La app fue escrita para el entorno de Claude, que expone window.storage.
// Aquí lo reemplazamos por la versión local basada en localStorage.
window.storage = storage;

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
