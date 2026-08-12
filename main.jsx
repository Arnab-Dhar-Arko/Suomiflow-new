import React from "react";
import ReactDOM from "react-dom/client";
import SuomiFlowApp from "./SuomiFlow (2).jsx";

window.storage = {
  async get(key, _flag) {
    const value = localStorage.getItem(key);
    return { value };
  },
  async set(key, value, _flag) {
    localStorage.setItem(key, value);
    return true;
  },
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<SuomiFlowApp />);
