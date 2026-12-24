import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import ErrorScreen from "./components/ErrorScreen";
import { AppProvider } from "./context/AppContext";
import "./styles/global.css";
import "./styles/study.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorScreen>
      <AppProvider>
        <App />
      </AppProvider>
    </ErrorScreen>
  </React.StrictMode>,
);
