import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/tailwind.css";
import "./styles/index.css";

// Early debug log to help diagnose blank page issues
console.log('index.jsx: starting app render');

const container = document.getElementById("root");
if (!container) {
	// If the root element is missing, log an explicit error instead of letting
	// createRoot throw a less descriptive exception which can be missed in the console.
	console.error('index.jsx: #root element not found in document. Ensure index.html contains <div id="root"></div>');
} else {
	try {
		const root = createRoot(container);
		root.render(<App />);
		console.log('index.jsx: App rendered');
	} catch (err) {
		console.error('index.jsx: error rendering app', err);
	}
}
