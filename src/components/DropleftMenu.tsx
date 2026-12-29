'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

interface NavItem {
  id: 'qr' | 'removebg' | 'vault';
  label: string;
  href: string;
  tabTarget?: 'text' | 'removebg';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'qr', label: 'QR CODE', href: '/', tabTarget: 'text' },
  { id: 'removebg', label: 'REMOVE BG', href: '/?tool=removebg', tabTarget: 'removebg' },
  { id: 'vault', label: 'VAULT', href: '/design-vault' },
];

export default function DropleftMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMenu = useCallback(() => {
    clearCloseTimer();
    setIsOpen(true);
  }, [clearCloseTimer]);

  const closeMenu = useCallback(() => {
    clearCloseTimer();
    setIsOpen(false);
    setHoveredId(null);
  }, [clearCloseTimer]);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setIsOpen(false);
      setHoveredId(null);
    }, 120);
  }, [clearCloseTimer]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  // Close menu on route change
  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  // Close on outside click or Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        closeMenu();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMenu();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeMenu]);

  const handleItemClick = (e: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    closeMenu();

    if (item.tabTarget && pathname === '/') {
      e.preventDefault();
      window.dispatchEvent(
        new CustomEvent('tools:switch-tab', { detail: item.tabTarget })
      );
      return;
    }

    if (item.href === pathname) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (item.tabTarget) {
      e.preventDefault();
      router.push(item.href);
    }
  };

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed right-6 bottom-6 z-[180] sm:right-10 sm:bottom-10"
    >
      <div
        className={`relative flex items-end justify-end ${
          isOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        onMouseLeave={scheduleClose}
      >
        <nav
          id="dropleft-menu"
          aria-label="Dropleft navigation"
          aria-hidden={!isOpen}
          onMouseEnter={openMenu}
          className={`w-[240px] origin-bottom-right rounded-[5px] bg-black p-2 shadow-2xl ring-1 ring-white/15 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[289px] ${
            isOpen
              ? 'pointer-events-auto visible translate-x-0 translate-y-0 scale-100 opacity-100'
              : 'pointer-events-none invisible translate-x-4 translate-y-2 scale-[0.86] opacity-0'
          }`}
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item, idx) => {
              const isHighlighted = hoveredId === item.id;
              return (
                <li
                  key={item.id}
                  className={`dropleft-item transition-all duration-200 ease-out ${
                    isOpen ? 'translate-y-0 opacity-100' : 'translate-y-3.5 opacity-0'
                  }`}
                  style={{
                    transitionDelay: isOpen ? `${50 + idx * 45}ms` : '0ms',
                  }}
                >
                  <Link
                    href={item.href}
                    tabIndex={isOpen ? 0 : -1}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(item.id)}
                    onBlur={() => setHoveredId(null)}
                    onClick={(e) => handleItemClick(e, item)}
                    className={`block rounded-[5px] px-4 py-2.5 font-sans text-3xl leading-tight font-normal tracking-tight whitespace-nowrap no-underline transition-all duration-200 ease-out hover:translate-x-1 hover:bg-[#F7F7EF] hover:text-black sm:text-[38px] ${
                      isHighlighted
                        ? 'translate-x-1 bg-[#F7F7EF] text-black'
                        : 'bg-transparent text-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          ref={triggerRef}
          type="button"
          aria-expanded={isOpen}
          aria-controls="dropleft-menu"
          aria-label="Open dropleft menu"
          tabIndex={isOpen ? -1 : 0}
          onMouseEnter={openMenu}
          onFocus={openMenu}
          className={`absolute right-0 bottom-0 flex h-12 w-20 shrink-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[6px] bg-[#D9D9D9] px-3 shadow-lg transition-[transform,opacity] duration-200 ease-out hover:scale-105 sm:h-[58px] sm:w-[96px] ${
            isOpen
              ? 'pointer-events-none invisible scale-90 opacity-0'
              : 'pointer-events-auto visible scale-100 opacity-100'
          }`}
        >
          <span className="block h-[3px] w-full bg-black" />
          <span className="block h-[3px] w-full bg-black" />
          <span className="block h-[3px] w-full bg-black" />
          <span className="block h-[3px] w-full bg-black" />
        </button>
      </div>
    </div>
  );
}
