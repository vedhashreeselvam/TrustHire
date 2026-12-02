import React, { useState } from 'react';
import { ShieldCheck, ScanSearch, BookOpen, History, Menu, X } from 'lucide-react';

export default function Navbar({ activePage, onNavigate, historyCount }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home', icon: ShieldCheck },
    { id: 'scanner', label: 'Offer Scanner', icon: ScanSearch },
    { id: 'learn', label: 'Learn About Scams', icon: BookOpen },
    { id: 'history', label: 'Scan History', icon: History, badge: historyCount },
  ];

  const handleNav = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => handleNav('home')}
          aria-label="TrustHire Home"
        >
          <span className="brand-mark" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path
                d="M14 2.5L4.5 6.5V13.4C4.5 19.35 8.55 24.85 14 26.2C19.45 24.85 23.5 19.35 23.5 13.4V6.5L14 2.5Z"
                fill="#1E1E1E"
                stroke="#4F8CFF"
                strokeWidth="1.8"
              />
              <path
                d="M10.2 14.1L12.8 16.7L18.2 11.3"
                stroke="#4F8CFF"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="brand-text">
            <strong>TrustHire</strong>
            <span className="brand-tag">Offer Verification</span>
          </span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-link ${isActive ? 'active' : ''}`}
                onClick={() => handleNav(item.id)}
              >
                <Icon size={16} />
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="nav-badge">{item.badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm hide-mobile"
            onClick={() => handleNav('scanner')}
          >
            Scan an Offer
          </button>
          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          <div className="container mobile-drawer-inner">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`mobile-nav-link ${activePage === item.id ? 'active' : ''}`}
                  onClick={() => handleNav(item.id)}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="nav-badge">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
