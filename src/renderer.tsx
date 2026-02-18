import './index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

console.log('Renderer process started');

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
    <App />
    </React.StrictMode>
  );
} else {
  console.error('Failed to find root element');
}
