import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {AccessPasswordGate} from './components/AccessPasswordGate.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <AccessPasswordGate>
    <App />
  </AccessPasswordGate>,
);
