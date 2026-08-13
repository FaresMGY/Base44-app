import React from 'react';
import { Link } from 'react-router-dom';
import { LogIn, LogOut, UserRound, Stethoscope } from 'lucide-react';
import Logo from '@/components/Logo';
import Toggles from '@/components/Toggles';
import CartButton from '@/components/CartButton';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/AuthContext';

export default function TopBar() {
  const { t } = useI18n();
  const { user, isAuthenticated, logout } = useAuth();
  return (
    <header className="glass-nav sticky top-0 z-40 w-full border-b border-border/50 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <Logo size={38} />
          <span className="flex flex-col leading-none">
            <span className="font-heading text-xl font-bold tracking-tight text-foreground">MedAlt</span>
            <span className="hidden sm:block text-[11px] text-muted-foreground">{t('brand_tagline')}</span>
          </span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Toggles />
          <CartButton />
          <Link to="/doctor" className="hidden sm:inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 h-9 text-sm font-medium text-foreground/80 hover:text-primary hover:border-primary/40 transition-colors">
            <Stethoscope className="w-4 h-4" />
            {t('doctor_nav')}
          </Link>
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-2 rounded-full bg-secondary/60 px-3 h-9 text-sm text-secondary-foreground">
                <UserRound className="w-4 h-4" />
                <span className="max-w-[140px] truncate">{user.full_name || user.email}</span>
              </span>
              <button type="button" onClick={() => logout()} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 h-9 text-sm font-medium text-foreground/80 hover:text-destructive hover:border-destructive/40 transition-colors">
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">{t('logout')}</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 h-9 text-sm font-medium text-foreground/80 hover:text-foreground hover:border-primary/40 transition-colors">
                <LogIn className="w-4 h-4" />
                <span className="hidden sm:inline">{t('login')}</span>
              </Link>
              <Link to="/register" className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-3.5 h-9 text-sm font-semibold shadow-sm hover:opacity-90 transition-opacity">
                {t('signup')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
