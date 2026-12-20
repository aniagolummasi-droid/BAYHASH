import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import AppBootstrap from './AppBootstrap.jsx';
import './assets/styles/style.css';
import './assets/styles/deposit.css';
import './assets/styles/account-status.css';
import './assets/styles/translator-preloader.css';
import './assets/styles/modal-responsive.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppBootstrap />
    </BrowserRouter>
  </React.StrictMode>
);
