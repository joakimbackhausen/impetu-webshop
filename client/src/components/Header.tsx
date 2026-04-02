import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'wouter';
import { Menu, X, Search, ShoppingBag, Phone, Mail, MapPin } from 'lucide-react';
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
      {/* Top info bar — desktop only */}
      <div className="hidden lg:block bg-white border-b border-gray-100">
        <div className="max-w-[1260px] mx-auto px-5 sm:px-6 xl:px-10 h-11 flex items-center justify-between text-[13px] text-gray-500">
          <div className="flex items-center gap-6">
            <a href="tel:+4521479746" className="flex items-center gap-1.5 hover:text-[#E30613] transition-colors">
              <Phone className="w-3.5 h-3.5" />
              <span>+45 21 47 97 46</span>
            </a>
            <a href="mailto:mk@impetu.dk" className="flex items-center gap-1.5 hover:text-[#E30613] transition-colors">
              <Mail className="w-3.5 h-3.5" />
              <span>mk@impetu.dk</span>
            </a>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            <span>Bromøllevej 21a, 8830 Tjele</span>
          </div>
        </div>
      </div>

      {/* Main header */}
      <header className="bg-white h-[80px] border-b border-gray-100">
        <div className="max-w-[1260px] mx-auto px-5 sm:px-6 xl:px-10 h-full">
          <div className="flex items-center justify-between h-full">
            {/* Logo */}
            <Link href="/" className="flex items-center shrink-0">
              <img
                src="/images/impetu-logo.jpg"
                alt="Impetu"
                className="h-14 w-auto"
              />
            </Link>

            {/* Desktop navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`text-[14px] font-medium tracking-wide transition-colors rounded-lg px-3 py-1.5 ${
                    location === link.href || location.startsWith(link.href + '/')
                      ? 'text-[#E30613] bg-red-50'
                      : 'text-[#1a1a1a] hover:text-[#E30613]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Right icons */}
            <div className="flex items-center gap-5">
              {/* Search */}
              <button className="text-gray-400 hover:text-[#E30613] transition-colors">
                <Search className="w-5 h-5" />
              </button>

              {/* Cart */}
              <button
                className="relative text-gray-400 hover:text-[#E30613] transition-colors"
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
                className="lg:hidden text-[#1a1a1a] p-1"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile dropdown */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-gray-100 shadow-lg">
            <nav className="px-5 py-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`block px-4 py-3 text-[16px] rounded-lg transition-colors ${
                    location === link.href
                      ? 'text-[#E30613] bg-red-50'
                      : 'text-[#1a1a1a] hover:text-[#E30613] hover:bg-gray-50'
                  }`}
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="px-5 pb-4 pt-2 border-t border-gray-100 space-y-2 text-[14px] text-gray-500">
              <a href="tel:+4521479746" className="flex items-center gap-2 hover:text-[#E30613]">
                <Phone className="w-4 h-4" /> +45 21 47 97 46
              </a>
              <a href="mailto:mk@impetu.dk" className="flex items-center gap-2 hover:text-[#E30613]">
                <Mail className="w-4 h-4" /> mk@impetu.dk
              </a>
            </div>
          </div>
        )}
      </header>

      <CartDrawer />
    </div>
  );
}
