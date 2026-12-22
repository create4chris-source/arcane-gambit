import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { CrashScreen } from './components/CrashScreen';
import { loadLanguage } from './i18n/language';
import './index.css';

void loadLanguage().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <CrashScreen>
      <App />
    </CrashScreen>,
  );
});
