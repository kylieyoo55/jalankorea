import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import './demo.css';
import App from './App';
import { PhoneFrame } from './ui';
import { loadAudioBank } from '../lib/audioBank';

void loadAudioBank();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PhoneFrame><App /></PhoneFrame>
  </StrictMode>,
);
