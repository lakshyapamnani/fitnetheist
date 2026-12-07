import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useAdmin } from '../context/AdminContext';
import { Menu, X, ArrowRight, Shield } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, activeTab, setActiveTab, openAuthModal, logoutUser, openCalorieModal } = useApp();
  const { isAdminAuthenticated } = useAdmin();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Regular users must not see or access the Admin portal button
  const showAdminAccess = !user || isAdminAuthenticated;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (sectionId: string, tabFallback: string = 'home') => {
    setIsMobileMenuOpen(false);
    if (activeTab !== 'home') {
      setActiveTab('home');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        setActiveTab(tabFallback);
      }
    }
  };

  const navItems = [
    { id: 'home', label: 'HOME', tabName: 'home' },
    { id: 'plan', label: 'MY PLAN', tabName: 'plan' },
    { id: 'progress', label: 'PROGRESS', tabName: 'progress' },
    { id: 'me', label: 'PROFILE', tabName: 'me' },
  ];

  return (
    <header 
      id="main-navigation-header"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-[#08080a]/95 backdrop-blur-md border-b border-white/10 py-3.5' 
          : 'bg-transparent border-b border-white/5 py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        
        {/* Brand Logo */}
        <button 
          id="nav-brand-logo"
          onClick={() => { setActiveTab('home'); setIsMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className="group flex items-center gap-2.5 text-left text-white focus:outline-none"
        >
          <img
            src="/logo.jpg"
            alt="Fitnetheist Logo"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-[#FFC515]/60 shadow-sm group-hover:scale-105 transition-transform"
          />
          <span className="font-display font-extrabold text-xl sm:text-2xl tracking-tighter text-white group-hover:text-[#FFC515] transition-colors">
            FITNETHEIST
          </span>
          <span className="h-1.5 w-1.5 bg-[#FFC515] rounded-full inline-block"></span>
        </button>

        {/* Desktop Navigation Links: HOME, MY PLAN, PROGRESS, PROFILE */}
        <nav id="desktop-navigation-links" className="hidden lg:flex items-center gap-8">
          {navItems.map((item) => {
            const isActive = activeTab === item.tabName || (item.id === 'plan' && ['tools', 'calculate', 'nutrition', 'train'].includes(activeTab));
            return (
              <button
                key={item.id}
                id={`nav-link-${item.id}`}
                onClick={() => {
                  setActiveTab(item.tabName);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`text-xs font-mono-num font-semibold tracking-wider transition-all uppercase ${
                  isActive
                    ? 'text-[#FFC515] border-b-2 border-[#FFC515] pb-0.5' 
                    : 'text-white/65 hover:text-[#FFC515]'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <button
            id="nav-link-coaching"
            onClick={() => handleNavClick('rate-cards-section')}
            className="text-xs font-mono-num font-semibold tracking-wider text-white/50 hover:text-white uppercase transition-colors"
          >
            COACHING & PRICING
          </button>

          <button
            id="nav-link-policy"
            onClick={() => { setActiveTab('policy'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className={`text-xs font-mono-num font-semibold tracking-wider transition-colors uppercase ${
              activeTab === 'policy' ? 'text-[#FFC515] border-b-2 border-[#FFC515] pb-0.5' : 'text-white/50 hover:text-white'
            }`}
          >
            POLICY & CONSENT
          </button>
        </nav>

        {/* Right CTA Actions */}
        <div id="nav-right-actions" className="hidden lg:flex items-center gap-3">
          {showAdminAccess && (
            <button
              id="nav-admin-portal-button"
              onClick={() => { setActiveTab('admin'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              title="Admin Portal"
              className={`text-xs font-mono-num font-semibold tracking-wider flex items-center gap-1 px-2.5 py-1.5 border uppercase transition-colors ${
                activeTab === 'admin'
                  ? 'bg-[#FFC515] text-black border-[#FFC515]'
                  : 'text-white/60 hover:text-[#FFC515] border-white/10 hover:border-[#FFC515]/40 bg-[#101014]'
              }`}
            >
              <Shield size={13} className={activeTab === 'admin' ? 'text-black' : 'text-[#FFC515]'} />
              <span>ADMIN</span>
            </button>
          )}

          <button
            id="nav-connect-button"
            onClick={() => handleNavClick('connect-with-us-section')}
            className="text-xs font-mono-num font-semibold tracking-wider text-white/70 hover:text-white px-3 py-1.5 uppercase transition-colors"
          >
            CONNECT
          </button>

          {user ? (
            <div className="flex items-center gap-3">
              <button
                id="nav-dashboard-button"
                onClick={() => setActiveTab('plan')}
                className={`px-3 py-1.5 text-xs font-mono-num font-semibold tracking-wider uppercase border transition-all ${
                  activeTab === 'plan' || activeTab === 'me' || activeTab === 'dashboard'
                    ? 'bg-white text-black border-white'
                    : 'text-white border-white/20 hover:border-white/50 bg-[#101014]'
                }`}
              >
                MY DASHBOARD ({user.name.split(' ')[0]})
              </button>
              
              <button
                id="nav-logout-button"
                onClick={logoutUser}
                title="Sign out"
                className="text-xs text-white/50 hover:text-white font-mono-num tracking-wide"
              >
                LOGOUT
              </button>
            </div>
          ) : (
            <button
              id="nav-login-button"
              onClick={() => openAuthModal('login')}
              className="text-xs font-mono-num font-semibold tracking-wider text-white/70 hover:text-white px-3 py-1.5 uppercase"
            >
              LOGIN
            </button>
          )}

          {/* Primary Action: START NOW */}
          <button
            id="nav-start-now-button"
            onClick={() => {
              if (!user) {
                openCalorieModal();
              } else {
                setActiveTab('plan');
              }
            }}
            className="px-4 py-2 text-xs font-mono-num font-extrabold tracking-wider text-black bg-[#d8ff38] hover:bg-[#c9f028] transition-colors uppercase shadow-[0_0_15px_rgba(216,255,56,0.25)]"
          >
            {user ? 'MY PROTOCOL' : 'START NOW'}
          </button>
        </div>

        {/* Mobile menu toggle */}
        <div className="flex items-center gap-2.5 lg:hidden">
          <button
            onClick={() => {
              if (!user) {
                openCalorieModal();
              } else {
                setActiveTab('plan');
              }
            }}
            className="px-3 py-1.5 text-[11px] font-mono-num font-extrabold text-black bg-[#d8ff38] uppercase"
          >
            {user ? 'MY PLAN' : 'START NOW'}
          </button>
          <button
            id="mobile-hamburger-button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-white p-2 border border-white/10 hover:border-white/30"
            aria-label="Toggle Navigation"
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div id="mobile-navigation-drawer" className="lg:hidden fixed inset-x-0 top-[60px] bg-[#08080a]/98 backdrop-blur-2xl border-b border-white/15 px-5 py-6 space-y-4 max-h-[calc(100vh-60px)] overflow-y-auto shadow-2xl">
          
          <div className="space-y-2 font-mono-num text-xs">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.tabName);
                  setIsMobileMenuOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full text-left py-3 px-4 border border-white/10 bg-[#101014] text-white hover:border-[#FFC515] hover:text-[#FFC515] uppercase font-bold tracking-wider flex items-center justify-between"
              >
                <span>{item.label}</span>
                <ArrowRight size={14} className="text-[#FFC515]" />
              </button>
            ))}
            <button
              onClick={() => {
                handleNavClick('rate-cards-section');
              }}
              className="w-full text-left py-3 px-4 border border-white/10 bg-[#101014] text-white/70 hover:border-[#FFC515] hover:text-[#FFC515] uppercase font-bold tracking-wider flex items-center justify-between"
            >
              <span>COACHING & PRICING</span>
              <ArrowRight size={14} className="text-[#FFC515]" />
            </button>

            <button
              onClick={() => {
                setActiveTab('policy');
                setIsMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full text-left py-3 px-4 border border-white/10 bg-[#101014] text-white/70 hover:border-[#FFC515] hover:text-[#FFC515] uppercase font-bold tracking-wider flex items-center justify-between"
            >
              <span>POLICY & CONSENT FORM</span>
              <ArrowRight size={14} className="text-[#FFC515]" />
            </button>
          </div>

          <div className="pt-3 border-t border-white/10 space-y-2">
            {showAdminAccess && (
              <button
                onClick={() => { setActiveTab('admin'); setIsMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="w-full py-2.5 px-4 border border-[#FFC515]/40 bg-[#FFC515]/10 text-[#FFC515] font-mono-num text-xs uppercase font-bold flex items-center justify-center gap-2"
              >
                <Shield size={14} className="text-[#FFC515]" />
                <span>ADMIN PORTAL</span>
              </button>
            )}

            <button
              onClick={() => handleNavClick('connect-with-us-section')}
              className="w-full py-3 text-center border border-white/20 text-white font-mono-num text-xs uppercase font-bold"
            >
              CONNECT WITH US
            </button>
            
            {user ? (
              <div className="space-y-2">
                <button
                  onClick={() => { setActiveTab('plan'); setIsMobileMenuOpen(false); }}
                  className="w-full py-3 bg-white text-black font-mono-num text-xs uppercase font-bold"
                >
                  MY DASHBOARD ({user.name})
                </button>
                <button
                  onClick={() => { logoutUser(); setIsMobileMenuOpen(false); }}
                  className="w-full py-2.5 border border-white/15 text-white/70 font-mono-num text-xs uppercase"
                >
                  LOGOUT
                </button>
              </div>
            ) : (
              <button
                onClick={() => { openAuthModal('login'); setIsMobileMenuOpen(false); }}
                className="w-full py-3 border border-white/15 text-white/80 font-mono-num text-xs uppercase"
              >
                LOGIN
              </button>
            )}

            <button
              onClick={() => handleNavClick('rate-cards-section')}
              className="w-full py-3.5 bg-[#FFC515] text-black font-mono-num font-extrabold text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(255,197,21,0.25)]"
            >
              START YOUR TRANSFORMATION →
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
