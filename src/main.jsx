import React from "react";
import { createRoot } from "react-dom/client";
import ArterialGraph from "./ArterialGraph.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ArterialGraph />
  </React.StrictMode>
);
