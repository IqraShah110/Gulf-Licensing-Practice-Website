'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SignInButton, SignUpButton, SignedIn, SignedOut, useUser, useClerk } from '@clerk/nextjs';
import { Menu, X, User, LogOut, Settings } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const pathname = usePathname();
  const { user } = useUser();
  const { signOut } = useClerk();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  }, [pathname]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };

    if (profileDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileDropdownOpen]);

  const navLinks = [
    { href: '/admin', label: 'Admin', protected: true, adminOnly: true },
    { href: '/exams', label: 'Exams', protected: true },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <>
      <nav className="fixed top-2 left-0 right-0 z-50 flex justify-center px-2 pointer-events-none">
        <div className={`pointer-events-auto bg-white/70 backdrop-blur-2xl border border-white/40 shadow-[0_8px_32px_rgba(0,0,0,0.08)] rounded-full px-2 sm:px-4 py-2 flex items-center justify-between md:justify-center gap-1 sm:gap-2 w-full md:w-auto max-w-3xl transition-all duration-300 ${
          scrolled ? 'shadow-[0_8px_32px_rgba(0,0,0,0.12)]' : ''
        }`}>
          
          {/* Logo */}
          <Link 
            href="/" 
            className="flex items-center px-2 sm:px-3 py-1.5 hover:bg-white/60 rounded-full transition-colors"
          >
            <span className="text-sm sm:text-base md:text-lg font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
              GulfCertify
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              if (link.protected) {
                return (
                  <SignedIn key={link.href}>
                    {link.adminOnly && user?.publicMetadata?.role !== 'admin' ? null : (
                      <Link
                        href={link.href}
                        className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${
                          pathname === link.href
                            ? 'text-blue-600 bg-blue-50/80'
                            : 'text-gray-700 hover:text-gray-900 hover:bg-white/60'
                        }`}
                      >
                        {link.label}
                      </Link>
                    )}
                  </SignedIn>
                );
              }
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${
                    pathname === link.href
                      ? 'text-blue-600 bg-blue-50/80'
                      : 'text-gray-700 hover:text-gray-900 hover:bg-white/60'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center gap-2 ml-2">
            <SignedOut>
              <SignInButton mode="modal">
                <button className="px-4 py-1.5 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-white/60 rounded-full transition-colors">
                  Login
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="px-4 py-1.5 bg-gray-900/90 backdrop-blur-sm text-white text-sm font-semibold rounded-full hover:bg-gray-900 transition-colors shadow-lg shadow-gray-900/20">
                  Get Started
                </button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              {/* Profile Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 hover:bg-white/60 rounded-full transition-colors"
                >
                  {user?.imageUrl ? (
                    <img src={user.imageUrl} alt="Profile" className="w-7 h-7 rounded-full object-cover" />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white text-xs font-semibold">
                      {user?.firstName?.[0] || user?.emailAddresses?.[0]?.emailAddress?.[0]?.toUpperCase() || 'U'}
                    </div>
                  )}
                </button>

                <AnimatePresence>
                  {profileDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-2 w-64 bg-white/90 backdrop-blur-2xl border border-gray-200 rounded-2xl shadow-xl overflow-hidden"
                    >
                      {/* User Info */}
                      <div className="px-4 py-3 border-b border-gray-200">
                        <div className="flex items-center gap-3">
                          {user?.imageUrl ? (
                            <img src={user.imageUrl} alt="Profile" className="w-10 h-10 rounded-full object-cover" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white font-semibold">
                              {user?.firstName?.[0] || user?.emailAddresses?.[0]?.emailAddress?.[0]?.toUpperCase() || 'U'}
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">
                              {user?.firstName || user?.username || 'User'}
                            </p>
                            <p className="text-xs text-gray-600 truncate">
                              {user?.emailAddresses?.[0]?.emailAddress}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Menu Items */}
                      <div className="py-2">
                        <Link
                          href="/account"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100/80 transition-colors"
                        >
                          <Settings className="w-4 h-4" />
                          Manage Account
                        </Link>
                        <button
                          onClick={() => {
                            setProfileDropdownOpen(false);
                            signOut();
                          }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50/80 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </SignedIn>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              className="p-1.5 text-gray-900 hover:bg-white/60 rounded-full transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Dropdown Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            
            {/* Dropdown Menu */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ 
                duration: 0.3,
                ease: [0.32, 0.72, 0, 1]
              }}
              className="fixed top-20 left-2 right-2 z-50 md:hidden"
            >
              <div className="bg-white/70 backdrop-blur-2xl border border-white/40 shadow-[0_8px_32px_rgba(0,0,0,0.12)] rounded-3xl overflow-hidden">
                {/* User Info (Signed In Only) */}
                <SignedIn>
                  <div className="px-4 py-4 border-b border-gray-200/60 bg-white/40">
                    <div className="flex items-center gap-3">
                      {user?.imageUrl ? (
                        <img src={user.imageUrl} alt="Profile" className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                          {user?.firstName?.[0] || user?.emailAddresses?.[0]?.emailAddress?.[0]?.toUpperCase() || 'U'}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 truncate">
                          {user?.firstName && user?.lastName 
                            ? `${user.firstName} ${user.lastName}` 
                            : user?.firstName || user?.username || 'User'}
                        </p>
                        <p className="text-xs text-gray-600 truncate">
                          {user?.emailAddresses?.[0]?.emailAddress}
                        </p>
                      </div>
                    </div>
                  </div>
                </SignedIn>

                {/* Menu Items */}
                <div className="flex flex-col py-2">
                  {navLinks.map((link) => {
                    if (link.protected) {
                      return (
                        <SignedIn key={link.href}>
                          {link.adminOnly && user?.publicMetadata?.role !== 'admin' ? null : (
                            <Link
                              href={link.href}
                              onClick={() => setMobileMenuOpen(false)}
                              className={`px-4 py-3 text-sm font-medium transition-colors ${
                                pathname === link.href
                                  ? 'text-blue-600 bg-blue-50/60'
                                  : 'text-gray-800 hover:bg-white/60'
                              }`}
                            >
                              {link.label}
                            </Link>
                          )}
                        </SignedIn>
                      );
                    }
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`px-4 py-3 text-sm font-medium transition-colors ${
                          pathname === link.href
                            ? 'text-blue-600 bg-blue-50/60'
                            : 'text-gray-800 hover:bg-white/60'
                        }`}
                      >
                        {link.label}
                      </Link>
                    );
                  })}
                  
                  {/* Signed In Menu Items */}
                  <SignedIn>
                    <div className="h-px bg-gradient-to-r from-transparent via-gray-200/60 to-transparent my-1"></div>
                    <Link
                      href="/account"
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-4 py-3 text-sm font-medium text-gray-800 hover:bg-white/60 transition-colors flex items-center gap-2"
                    >
                      <Settings className="w-4 h-4" />
                      Manage Account
                    </Link>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        signOut();
                      }}
                      className="px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50/60 transition-colors text-left flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </SignedIn>
                  
                  {/* Signed Out Auth Section */}
                  <SignedOut>
                    <div className="h-px bg-gradient-to-r from-transparent via-gray-200/60 to-transparent my-1"></div>
                    <SignInButton mode="modal">
                      <button 
                        className="mx-2 my-1 px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-white/60 rounded-2xl transition-colors text-center"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Login
                      </button>
                    </SignInButton>
                    <SignUpButton mode="modal">
                      <button 
                        className="mx-2 mb-2 px-4 py-2.5 bg-gray-900/90 backdrop-blur-sm text-white text-sm font-semibold rounded-2xl hover:bg-gray-900 transition-colors text-center shadow-lg shadow-gray-900/20"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Get Started
                      </button>
                    </SignUpButton>
                  </SignedOut>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
