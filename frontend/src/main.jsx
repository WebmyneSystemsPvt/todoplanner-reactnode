import React from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import './index.css';
import './assets/custom.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <>
    <App />
    <Toaster position="top-right" />
  </>
);
