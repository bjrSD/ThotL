import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client"; // Conservé au cas où d'autres composants l'utilisent
import { useAuth } from "@/lib/AuthContext"; // NOUVEAU : On importe ton AuthContext Supabase
import {
  LayoutDashboard, Library, Compass, User,
  Plus, LogIn, Zap, Settings, Crown, MessageCircle,
  Twitter, Instagram, Swords, Brain, Flame, Users,
  FileBarChart, Trophy, Globe, Bell } from "lucide-react";
import NotificationBell from "@/components/shared/NotificationBell";
import UserAvatar from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import QuickAddModal from "@/components/shared/QuickAddModal";
import ChatBot from "@/components/shared/ChatBot";
import { useLanguage } from "@/lib/LanguageContext";
import { t } from "@/lib/i18n";
import MobileBottomNav from "@/components/mobile/MobileBottomNav";
import ContentImportModal from "@/components/shared/ContentImportModal";

// ─── Navigation structure ────────────────────────────────────────────────────
// Grouped for visual clarity in sidebar

const NAV_GROUPS = [
  {
    label: "Principal",
    items: [
      { name: "Dashboard", page: "Dashboard", icon: LayoutDashboard },
      { name: "Feed", page: "Feed", icon: MessageCircle },
      { name: "Bibliothèque", page: "Library", icon: Library },
      { name: "Découvrir", page: "Discover", icon: Compass },
    ],
  },
  {
    label: "Insights",
    items: [
      { name: "Carte du savoir", page: "BrainMap", icon: Brain },
      { name: "Heatmap", page: "Heatmap", icon: Flame },
      { name: "Rapports", page: "Reports", icon: FileBarChart, soon: true },
    ],
  },
  {
  label: "Social",
  items: [
    { name: "Défis", page: "Challenges", icon: Trophy },
    { name: "Duels", page: "Duels", icon: Swords },
    { name: "Classement", page: "Leaderboard", icon: Crown },
    { name: "Clubs", page: "Clubs", icon: Users },
    { name: "Messages", page: "Messages", icon: MessageCircle },
  ],
  },
  {
    label: "Compte",
    items: [
      { name: "Mon Profil", page: "Profile", icon: User },
      { name: "Notifications", page: "Notifications", icon: Bell },
      { name: "Intégrations", page: "Integrations", icon: Zap, soon: true },
      { name: "Paramètres", page: "Settings", icon: Settings },
    ],
  },
];

function ThotLogo({ dark = false, size = "md" }) {
  const imgH = size === "lg" ? "h-10" : "h-8";
  return (
    <div className="flex items-center">
      {dark ? (
        <img
          src="https://media.base44.com/images/public/69b18ae2b6a2664c5c01b197/ab640a937_logo_THOT-removebg-preview.png"
          alt="THOT"
          className={`${imgH} w-auto object-contain`}
          style={{ filter: "brightness(0) invert(1) drop-shadow(0 0 8px rgba(100,180,255,0.9))" }}
        />
      ) : (
        <>
          <img
            src="https://media.base44.com/images/public/69b18ae2b6a2664c5c01b197/ab640a937_logo_THOT-removebg-preview.png"
            alt="THOT"
            className={`${imgH} w-auto object-contain dark:hidden`}
          />
          <img
            src="https://media.base44.com/images/public/69b18ae2b6a2664c5c01b197/ab640a937_logo_THOT-removebg-preview.png"
            alt="THOT"
            className={`${imgH} w-auto object-contain hidden dark:block`}
            style={{ filter: "brightness(0) invert(1) drop-shadow(0 0 8px rgba(100,180,255,0.9))" }}
          />
        </>
      )}
    </div>
  );
}

export default function Layout({ children, currentPageName }) {
  const { language, changeLanguage } = useLanguage();
  
  // NOUVEAU : On utilise Supabase via ton AuthContext
  const { user: currentUser, isAuthenticated: isAuth, logout, navigateToLogin } = useAuth();
  
  const [isPremium, setIsPremium] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showImport, setShowImport] = useState(false);

  // Vérification du mode Premium avec les données Supabase
  useEffect(() => {
    if (currentUser) {
      setIsPremium(currentUser?.user_metadata?.is_premium || currentUser?.user_metadata?.role === "admin" || false);
    }
  }, [currentUser]);

  useEffect(() => {
    // Apply saved theme
    const saved = localStorage.getItem("thot-theme") || "auto";
    const root = document.documentElement;
    if (saved === "dark") root.classList.add("dark");
    else if (saved === "light") root.classList.remove("dark");
    else {
      if (window.matchMedia("(prefers-color-scheme: dark)").matches) root.classList.add("dark");
    }
  }, []);

  const isLanding = currentPageName === "Home";

  // ─── Landing layout ────────────────────────────────────────────────────────
  if (isLanding) {
    return (
      <>
        <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-lg border-b bg-white/95 border-border dark:bg-[#0a1628]/90 dark:border-white/10 transition-colors">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link to={createPageUrl("Home")}>
              <ThotLogo size="lg" />
            </Link>
            <div className="hidden md:flex items-center gap-6">
              {[
                { name: "Découvrir", page: "Discover" },
                { name: "Intégrations", page: "Integrations" },
                { name: "Premium", page: "Premium" },
                { name: "À propos", page: "About" },
              ].map((item) => (
                <Link key={item.page} to={createPageUrl(item.page)}
                  className="text-sm text-foreground/70 hover:text-foreground dark:text-white/70 dark:hover:text-white transition-colors">
                  {item.name}
                </Link>
              ))}
            </div>
            <div className="flex items-center gap-3">
              {/* Language selector */}
              <div className="flex gap-1 bg-white/10 p-1 rounded-lg backdrop-blur-sm border border-white/20">
                <button
                  onClick={() => changeLanguage('en')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded transition-all ${
                    language === 'en'
                      ? 'bg-white/20 text-white'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  {t('lang.english', language)}
                </button>
                <button
                  onClick={() => changeLanguage('fr')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded transition-all ${
                    language === 'fr'
                      ? 'bg-white/20 text-white'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  {t('lang.french', language)}
                </button>
              </div>
              {isAuth ? (
                <>
                  <Link to={createPageUrl("Dashboard")}>
                    <Button size="sm" variant="outline" className="gap-1.5 h-8 text-xs dark:border-white/20 dark:text-white dark:bg-white/10 dark:hover:bg-white/20">
                      <LayoutDashboard className="w-3.5 h-3.5" /> {t('layout.myDashboard', language)}
                    </Button>
                  </Link>
                  <Button size="sm" className="bg-accent hover:bg-accent/90 text-white gap-1.5"
                    onClick={() => logout()}>
                    {t('layout.logout', language)}
                  </Button>
                </>
              ) : (
                <>
                  <Button size="sm" variant="outline" className="gap-1.5 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white dark:border-white/20"
                    onClick={() => navigateToLogin()}>
                    <LogIn className="w-4 h-4" /> {t('layout.signin', language)}
                  </Button>
                  <Button size="sm" className="bg-accent hover:bg-accent/90 text-white"
                    onClick={() => navigateToLogin()}>
                    {t('layout.signup', language)}
                  </Button>
                </>
              )}
            </div>
          </div>
        </header>
        <main className="pt-16">{children}</main>

            {/* Landing Footer */}
            <footer className="bg-card border-t border-border">
              <div className="max-w-7xl mx-auto px-4 py-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                  <div className="col-span-2 md:col-span-1">
                    <div className="flex items-center gap-2 mb-4">
                      <ThotLogo size="lg" />
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">Le Strava du savoir. Suivez, progressez, brillez.</p>
                    <div className="flex gap-3">
                      <a href="https://twitter.com/thotapp" target="_blank" rel="noopener noreferrer"
                        className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-accent/20 transition-colors">
                        <Twitter className="w-4 h-4" />
                      </a>
                      <a href="https://instagram.com/thotapp" target="_blank" rel="noopener noreferrer"
                        className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-accent/20 transition-colors">
                        <Instagram className="w-4 h-4" />
                      </a>
                      <a href="https://tiktok.com/@thotapp" target="_blank" rel="noopener noreferrer"
                        className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-accent/20 transition-colors">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.17 8.17 0 0 0 4.78 1.52V6.77a4.85 4.85 0 0 1-1.01-.08z" /></svg>
                      </a>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-3">Produit</h4>
                    <ul className="space-y-2">
                      {[{ n: "Fonctionnalités", p: "Dashboard" }, { n: "Intégrations", p: "Integrations" }, { n: "Premium", p: "Premium" }, { n: "Défis", p: "Challenges" }].map((l) => (
                        <li key={l.p}><Link to={createPageUrl(l.p)} className="text-sm text-muted-foreground hover:text-foreground transition-colors">{l.n}</Link></li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-3">Entreprise</h4>
                    <ul className="space-y-2">
                      {[{ n: "À propos", p: "About" }, { n: "FAQ", p: "FAQ" }, { n: "Support", p: "Support" }].map((l, idx) => (
                        <li key={idx}><Link to={createPageUrl(l.p)} className="text-sm text-muted-foreground hover:text-foreground transition-colors">{l.n}</Link></li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-3">Légal</h4>
                    <ul className="space-y-2">
                      {[{ n: "Confidentialité", p: "Privacy" }, { n: "CGU", p: "Terms" }].map((l) => (
                        <li key={l.p}><Link to={createPageUrl(l.p)} className="text-sm text-muted-foreground hover:text-foreground transition-colors">{l.n}</Link></li>
                      ))}
                    </ul>
                  </div>
                </div>
                  <div className="border-t border-border pt-4 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-muted-foreground">© 2026 THOT SAS. Tous droits réservés.</p>
                    <div className="flex items-center gap-4">
                      <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Cookies</a>
                    </div>
                  </div>
                        </div>
                      </footer>
                    </>
                  );
                }
        
          // ─── App layout (authenticated/dashboard) ────────────────────────────────
          return (
            <>
              {/* Main content goes here */}
              {children}
            </>
          );
        }