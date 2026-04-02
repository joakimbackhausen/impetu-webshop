import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'wouter';
import { Menu, X, Search, ShoppingBag } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import CartDrawer from './CartDrawer';

const navLinks = [
  { label: 'Gravemaskiner', href: '/shop/gravemaskiner' },
  { label: 'Gummiged & Rendegraver', href: '/shop/gummiged' },
  { label: 'Minilæssere & Traktor', href: '/shop/minilaessere' },
  { label: 'Transport Tanke', href: '/shop/transport-tanke' },
  { label: 'Outlet', href: '/shop/outlet' },
  { label: 'Se alle', href: '/shop' },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [location] = useLocation();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { totalItems, setIsOpen } = useCart();

  const updateCSSVar = useCallback(() => {
    const h = wrapperRef.current?.getBoundingClientRect().height || 0;
    document.documentElement.style.setProperty('--header-h', `${Math.round(h)}px`);
  }, []);

  useEffect(() => {
    updateCSSVar();
    window.addEventListener('resize', updateCSSVar);
    if (document.fonts?.ready) {
      document.fonts.ready.then(updateCSSVar);
    }
    return () => window.removeEventListener('resize', updateCSSVar);
  }, [updateCSSVar]);

  return (
    <div ref={wrapperRef} className="fixed top-0 left-0 right-0 z-50">
      <header className="bg-[#3D4F65] h-[72px]">
        <div className="px-4 sm:px-6 xl:px-10 h-full">
          <div className="flex items-center justify-between h-full">
            {/* Logo */}
            <Link href="/" className="flex items-center shrink-0">
              <img
                src="/images/impetu-logo.png"
                alt="Impetu"
                className="h-10 w-auto"
                onError={(e) => {
                  // Text fallback if image not found
                  const target = e.currentTarget;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              <span
                className="hidden items-center justify-center px-3 py-1.5 border-2 border-[#E30613] rounded"
                style={{ display: 'none' }}
              >
                <span className="text-[#E30613] font-bold italic text-xl tracking-tight">
                  impetu
                </span>
              </span>
            </Link>

            {/* Desktop navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`text-[14px] font-medium tracking-wide transition-colors ${
                    location === link.href
                      ? 'text-white bg-white/10 rounded-lg px-3 py-1.5'
                      : 'text-white/80 hover:text-white px-3 py-1.5'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Right icons */}
            <div className="flex items-center gap-4">
              {/* Search */}
              <button className="text-white/80 hover:text-white transition-opacity">
                <Search className="w-5 h-5" />
              </button>

              {/* Cart */}
              <button
                className="relative text-white/80 hover:text-white transition-opacity"
                onClick={() => setIsOpen(true)}
              >
                <ShoppingBag className="w-5 h-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-[#E30613] text-white text-[10px] font-bold min-w-[18px] h-[18px] flex items-center justify-center rounded-full">
                    {totalItems}
                  </span>
                )}
              </button>

              {/* Mobile hamburger */}
              <button
                className="lg:hidden text-white p-1"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile dropdown */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#3D4F65] border-t border-white/10 shadow-lg">
            <nav className="px-5 py-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`block px-4 py-3 text-[16px] rounded-lg transition-colors ${
                    location === link.href
                      ? 'text-white bg-white/10'
                      : 'text-white/80 hover:text-white hover:bg-white/5'
                  }`}
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      <CartDrawer />
    </div>
  );
}
