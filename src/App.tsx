import { useState, useEffect, useRef } from 'react';
import AccountEmailSettings from './components/AccountEmailSettings';
import { useBackendAccount } from './lib/BackendAccountContext';
import type { AccountRole } from './lib/apiSession';
import AdminDashboard from './components/AdminDashboard';
import LandingPage from './components/LandingPage';
import CustomerDashboard from './components/CustomerDashboard';
import ArtistDashboard from './components/ArtistDashboard';
import RenterDashboard from './components/RenterDashboard';
import AuthModal from './components/AuthModal';
import SplashScreen from './components/SplashScreen';
import { AnimatePresence, LayoutGroup } from 'motion/react';
import { AppearanceProvider } from './lib/AppearanceContext';

type AuthType = 'login' | 'register_customer' | 'register_artist' | 'register_renter';

type Role = 'visitor' | 'customer' | 'artist' | 'renter' | 'admin';

export default function App() {
  const backend = useBackendAccount();
  const [demoRole, setDemoRole] = useState<Role>('visitor');
  const role: Role = backend.connected ? backend.account?.activeRole ?? 'visitor' : demoRole;
  const [showLanding, setShowLanding] = useState(false);
  const [showEmailSettings, setShowEmailSettings] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountTrigger = useRef<HTMLButtonElement>(null);
  const authOpener = useRef<HTMLElement | null>(null);
  const pendingAuthFocus = useRef<HTMLElement | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [authMode, setAuthMode] = useState<AuthType | null>(null);
  const [isSplashLogoTransition, setIsSplashLogoTransition] = useState(false);

  function openAuth(mode: AuthType) {
    if (!authMode) authOpener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setAuthMode(mode);
  }
  function closeAuth() {
    pendingAuthFocus.current = authOpener.current;
    setAuthMode(null);
  }
  useEffect(() => {
    if (authMode) return;
    const opener = pendingAuthFocus.current;
    pendingAuthFocus.current = null;
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  }, [authMode]);
  useEffect(() => {
    setShowLanding(false);
    setShowEmailSettings(false);
    setAccountMenuOpen(false);
    if (backend.account) setAuthMode(null);
  }, [backend.connected, backend.account?.id]);
  function handleLogin(nextRole: string) {
    if (!backend.connected) setDemoRole(nextRole as Role);
    setShowLanding(false);
    setAuthMode(null);
  }
  const accountControl = backend.connected && backend.account ? <div className="relative">
    <button ref={accountTrigger} type="button" className="btn-primary" aria-label="Account roles and sign out"
      aria-expanded={accountMenuOpen} disabled={backend.busy || backend.checking} onClick={() => setAccountMenuOpen(!accountMenuOpen)}>
      {backend.account.displayName}
    </button>
    {accountMenuOpen && <div className="card absolute right-0 top-full mt-3 p-2 w-52 z-50">
      {backend.account.roles.map(nextRole => <button key={nextRole} type="button" className="w-full px-3 py-2 text-left text-sm"
        disabled={backend.busy} aria-pressed={role === nextRole} onClick={() => {
          setAccountMenuOpen(false);
          void backend.changeRole(nextRole as AccountRole).then(() => setShowLanding(false)).catch(() => {});
        }}>{nextRole}</button>)}
      <button type="button" className="w-full px-3 py-2 text-left text-sm" onClick={() => {
        setAccountMenuOpen(false); accountTrigger.current?.focus(); setShowEmailSettings(true);
      }}>Email settings</button>
      <button type="button" className="w-full px-3 py-2 text-left text-sm" disabled={backend.busy} onClick={() => {
        setAccountMenuOpen(false); void backend.signOut().catch(() => {});
      }}>Sign out</button>
    </div>}
  </div> : null;

  return (
    <AppearanceProvider isDark={isDark} onThemeChange={setIsDark}>
      {backend.error && <div className="sl-account-error" role="alert"><span>{backend.error}</span>
        <button type="button" onClick={backend.retry} disabled={backend.busy || backend.checking}>Try again</button>
        <button type="button" aria-label="Dismiss account notice" onClick={backend.dismiss}>×</button></div>}
      {showEmailSettings && backend.account && <AccountEmailSettings email={backend.account.email} onClose={() => setShowEmailSettings(false)} />}
      <LayoutGroup id="stagelink-brand">
        <AnimatePresence>
          {!isLoaded && <SplashScreen key="splash" onComplete={() => { setIsSplashLogoTransition(true); setIsLoaded(true); }} />}
        </AnimatePresence>
        {isLoaded && (
          <div key={`${backend.account?.id ?? 'preview'}:${role}`} className="theme-root min-h-screen">
            {role === 'visitor' || showLanding ? (
              <>
                <LandingPage onAuth={openAuth} onReturnToDashboard={role !== 'visitor' ? () => setShowLanding(false) : undefined} isDark={isDark} onThemeChange={setIsDark} isSplashLogoTransition={isSplashLogoTransition} />
                {authMode && <AuthModal initialMode={authMode} onClose={closeAuth} onSuccess={handleLogin} />}
              </>
            ) : (
              role === 'customer' ? <CustomerDashboard onOpenBooking={() => {}} onOpenPayments={() => {}} onOpenChat={() => {}} roleControl={accountControl} onGoToLanding={() => setShowLanding(true)} /> : role === 'artist' ? <ArtistDashboard onOpenWorkspace={() => {}} roleControl={accountControl} onGoToLanding={() => setShowLanding(true)} /> : role === 'renter' ? <RenterDashboard onOpenWorkspace={() => {}} roleControl={accountControl} onGoToLanding={() => setShowLanding(true)} /> : <AdminDashboard roleControl={accountControl} onGoToLanding={() => setShowLanding(true)} />
            )}
            {showLanding && !authMode && <div className="fixed bottom-6 right-6 z-50">{accountControl}</div>}
          </div>
        )}
      </LayoutGroup>
    </AppearanceProvider>
  );
}
