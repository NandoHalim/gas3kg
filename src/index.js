import React from "react";
import ReactDOM from "react-dom/client"; // Import dari 'react-dom/client'
import ToastProvider from "./context/ToastContext";
import App from "./App";

function RootApp() {
  return (
    <ToastProvider>
      <App />
    </ToastProvider>
  );
}

// Create root element
const root = ReactDOM.createRoot(document.getElementById("root"));

// Render app
root.render(<RootApp />);
