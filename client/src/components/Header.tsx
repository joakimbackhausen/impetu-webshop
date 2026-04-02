import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'wouter';
import { Menu, X, Search, ShoppingBag, Phone, Mail, MapPin } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useQuery } from '@tanstack/react-query';
import CartDrawer from './CartDrawer';

interface Category {
  id: number;
  slug: string;
  name: string;
  image: string;
  count: number;
  url: string;
  parentId: number | null;
}

// Short display names for the top nav
const SHORT_NAMES: Record<string, string> = {
  'REDSKABER GRAVERMASKINER OG MINIGRAVER': 'Gravemaskiner',
  'GUMMIGED OG RENDEGRAVER': 'Gummiged',
  'MINILÆSSER OG TRAKTOR': 'Minilæsser & Traktor',
  'TRANSPORT TANKE TIL DIESEL, BENZIN OG ADBLUE': 'Transport Tanke',
  'SVEJSEBESLAG': 'Svejsebeslag',
  'OUTLET BRUGT': 'Outlet',
};

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState<string | null>(null);
  const [location] = useLocation();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const megaTimeout = useRef<ReturnType<typeof setTimeout>>();
  const { totalItems, setIsOpen } = useCart();

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    queryFn: () => fetch('/api/categories').then((r) => r.json()),
    staleTime: 5 * 60 * 1000,
  });

  const parentCategories = categories.filter((c) => c.parentId === null && c.count > 0);
  const getChildren = (parentId: number) =>
    categories.filter((c) => c.parentId === parentId && c.count > 0).sort((a, b) => b.count - a.count);

  const updateCSSVar = useCallback(() => {
    const h = wrapperRef.current?.getBoundingClientRect().height || 0;
    document.documentElement.style.setProperty('--header-h', `${Math.round(h)}px`);
  }, []);

  useEffect(() => {
    updateCSSVar();
    window.addEventListener('resize', updateCSSVar);
    if (document.fonts?.ready) document.fonts.ready.then(updateCSSVar);
    return () => window.removeEventListener('resize', updateCSSVar);
  }, [updateCSSVar]);

  const handleMegaEnter = (slug: string) => {
    clearTimeout(megaTimeout.current);
    setMegaOpen(slug);
  };

  const handleMegaLeave = () => {
    megaTimeout.current = setTimeout(() => setMegaOpen(null), 150);
  };

  return (
    <div ref={wrapperRef} className="fixed top-0 left-0 right-0 z-50">
      {/* Top info bar */}
      <div className="hidden lg:block bg-white border-b border-gray-100">
        <div className="max-w-[1260px] mx-auto px-5 sm:px-6 xl:px-10 h-11 flex items-center justify-between text-[13px] text-gray-500">
          <div className="flex items-center gap-6">
            <a href="tel:+4521479746" className="flex items-center gap-1.5 hover:text-[#E30613] transition-colors">
              <Phone className="w-3.5 h-3.5" />+45 21 47 97 46
            </a>
            <a href="mailto:mk@impetu.dk" className="flex items-center gap-1.5 hover:text-[#E30613] transition-colors">
              <Mail className="w-3.5 h-3.5" />mk@impetu.dk
            </a>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />Bromøllevej 21a, 8830 Tjele
          </div>
        </div>
      </div>

      {/* Main header */}
      <header className="bg-white h-[72px] border-b border-gray-100">
        <div className="max-w-[1260px] mx-auto px-5 sm:px-6 xl:px-10 h-full">
          <div className="flex items-center justify-between h-full">
            {/* Logo */}
            <Link href="/" className="flex items-center shrink-0">
              <img src="/images/impetu-logo.jpg" alt="Impetu" className="h-12 w-auto" />
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center h-full">
              {parentCategories.map((cat) => {
                const children = getChildren(cat.id);
                const hasChildren = children.length > 0;
                const shortName = SHORT_NAMES[cat.name] || cat.name;
                const isActive = location.includes(cat.slug);

                return (
                  <div
                    key={cat.id}
                    className="relative h-full flex items-center"
                    onMouseEnter={() => hasChildren ? handleMegaEnter(cat.slug) : setMegaOpen(null)}
                    onMouseLeave={handleMegaLeave}
                  >
                    <Link
                      href={`/shop/${cat.slug}`}
                      className={`h-full flex items-center px-4 text-[14px] font-medium transition-colors border-b-2 ${
                        isActive
                          ? 'text-[#E30613] border-[#E30613]'
                          : 'text-[#333] hover:text-[#E30613] border-transparent'
                      }`}
                    >
                      {shortName}
                    </Link>

                    {/* Mega dropdown */}
                    {hasChildren && megaOpen === cat.slug && (
                      <div
                        className="absolute top-full left-0 pt-0"
                        onMouseEnter={() => handleMegaEnter(cat.slug)}
                        onMouseLeave={handleMegaLeave}
                      >
                        <div className="bg-white shadow-[0_20px_60px_rgba(0,0,0,0.10)] border-t-2 border-[#E30613] min-w-[280px]">
                          <div className="py-2">
                            {children.map((child) => (
                              <Link
                                key={child.id}
                                href={`/shop/${child.slug}`}
                                className="flex items-center justify-between px-6 py-3 text-[14px] text-[#333] hover:text-[#E30613] hover:bg-gray-50/80 transition-colors"
                                onClick={() => setMegaOpen(null)}
                              >
                                {child.name}
                                <span className="text-[12px] text-gray-300 font-medium">{child.count}</span>
                              </Link>
                            ))}
                          </div>
                          <div className="border-t border-gray-100">
                            <Link
                              href={`/shop/${cat.slug}`}
                              className="flex items-center px-6 py-3 text-[13px] font-semibold text-[#E30613] hover:bg-red-50/50 transition-colors"
                              onClick={() => setMegaOpen(null)}
                            >
                              Se alle {shortName.toLowerCase()} →
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              <Link
                href="/shop"
                className={`h-full flex items-center px-4 text-[14px] font-medium transition-colors border-b-2 ${
                  location === '/shop' ? 'text-[#E30613] border-[#E30613]' : 'text-[#333] hover:text-[#E30613] border-transparent'
                }`}
              >
                Se alle
              </Link>
            </nav>

            {/* Right icons */}
            <div className="flex items-center gap-5">
              <button className="text-gray-400 hover:text-[#E30613] transition-colors">
                <Search className="w-[22px] h-[22px]" />
              </button>
              <button
                className="relative text-gray-400 hover:text-[#E30613] transition-colors"
                onClick={() => setIsOpen(true)}
              >
                <ShoppingBag className="w-[22px] h-[22px]" />
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-[#E30613] text-white text-[10px] font-bold min-w-[18px] h-[18px] flex items-center justify-center rounded-full">
                    {totalItems}
                  </span>
                )}
              </button>
              <button className="lg:hidden text-[#1a1a1a] p-1" onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile dropdown */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-gray-100 shadow-lg max-h-[80vh] overflow-y-auto">
            <nav className="py-2">
              {parentCategories.map((cat) => {
                const children = getChildren(cat.id);
                const shortName = SHORT_NAMES[cat.name] || cat.name;
                return (
                  <div key={cat.id}>
                    <Link
                      href={`/shop/${cat.slug}`}
                      className="block px-6 py-3.5 text-[15px] font-semibold text-[#1a1a1a] hover:text-[#E30613] transition-colors"
                      onClick={() => setMobileOpen(false)}
                    >
                      {shortName}
                    </Link>
                    {children.length > 0 && (
                      <div className="bg-gray-50/50">
                        {children.map((child) => (
                          <Link
                            key={child.id}
                            href={`/shop/${child.slug}`}
                            className="block pl-10 pr-6 py-2.5 text-[14px] text-gray-500 hover:text-[#E30613] transition-colors"
                            onClick={() => setMobileOpen(false)}
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              <Link
                href="/shop"
                className="block px-6 py-3.5 text-[15px] font-semibold text-[#E30613]"
                onClick={() => setMobileOpen(false)}
              >
                Se alle produkter
              </Link>
            </nav>
            <div className="px-6 pb-4 pt-2 border-t border-gray-100 space-y-2.5 text-[14px] text-gray-500">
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
