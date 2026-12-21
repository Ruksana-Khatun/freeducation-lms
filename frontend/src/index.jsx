import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import store from "./Redux/store";
import { Provider } from "react-redux";
import { Toaster } from "react-hot-toast";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <Toaster
          position="top-center"
          gutter={10}
          toastOptions={{
            duration: 3600,
            style: {
              background: "#111720",
              color: "#e2e8f0",
              border: "1px solid #263449",
              borderRadius: "12px",
              boxShadow: "0 14px 36px rgba(0, 0, 0, 0.35)",
              padding: "12px 16px",
            },
            success: { iconTheme: { primary: "#22c55e", secondary: "#08110c" } },
            error: { iconTheme: { primary: "#f87171", secondary: "#1b0d10" } },
          }}
        />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);

