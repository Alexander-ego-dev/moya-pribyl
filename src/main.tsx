import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import './style.css';
import './november.css';
import './winter.css';
import './holiday.css';
import './frost.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
