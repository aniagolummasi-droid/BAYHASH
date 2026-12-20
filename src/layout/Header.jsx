import { Link } from 'react-router-dom';
import { Languages } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function Header() {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  return (
    <header className="nav">
      <Link className="brand" to="/"><span className="brand-icon">◈</span>BAYHASH</Link>
      <nav>
        <a href="/#about">{t('about')}</a><a href="/#plans">{t('plans')}</a><a href="/#features">{t('features')}</a><a href="/#faq">{t('faq')}</a><a href="/#contact">{t('contact')}</a>
      </nav>
      <div className="nav-actions">
        <label className="language-control" title={t('language')}><Languages size={14}/><select aria-label={t('language')} value={language} onChange={(event) => setLanguage(event.target.value)}><option value="en">EN</option><option value="es">ES</option></select></label>
        {user ? <><Link className="btn outline small" to="/dashboard">{t('dashboard')}</Link><button className="btn gold small" onClick={logout}>{t('signout')}</button></> : <><Link className="btn outline small" to="/login">{t('login')}</Link><Link className="btn gold small" to="/register">{t('signup')}</Link></>}
      </div>
    </header>
  );
}
