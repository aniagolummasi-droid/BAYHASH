import { useEffect, useState } from 'react';
import App from './App.jsx';
import Preloader from './components/Preloader.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';

export default function AppBootstrap() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 650);
    return () => window.clearTimeout(timer);
  }, []);

  if (!ready) return <Preloader />;
  return <LanguageProvider><App /></LanguageProvider>;
}
