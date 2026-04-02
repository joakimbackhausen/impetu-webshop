import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'wouter';
import { Menu, X, Search, ShoppingBag, Phone, Mail, MapPin, ChevronDown, ChevronRight } from 'lucide-react';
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

  // Build nav from real categories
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
    if (document.fonts?.ready) {
      document.fonts.ready.then(updateCSSVar);
    }
    return () => window.removeEventListener('resize', updateCSSVar);
  }, [updateCSSVar]);

  const handleMegaEnter = (slug: string) => {
    clearTimeout(megaTimeout.current);
    setMegaOpen(slug);
  };

  const handleMegaLeave = () => {
    megaTimeout.current = setTimeout(() => setMegaOpen(null), 200);
  };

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
              <img src="/images/impetu-logo.jpg" alt="Impetu" className="h-14 w-auto" />
            </Link>

            {/* Desktop navigation with mega menu */}
            <nav className="hidden lg:flex items-center gap-0.5 h-full">
              {parentCategories.map((cat) => {
                const children = getChildren(cat.id);
                const hasChildren = children.length > 0;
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
                      className={`flex items-center gap-1 text-[13px] font-semibold tracking-wide uppercase transition-colors px-3 py-1.5 rounded-lg ${
                        isActive ? 'text-[#E30613]' : 'text-[#1a1a1a] hover:text-[#E30613]'
                      }`}
                    >
                      {cat.name.length > 25 ? cat.name.split(' ').slice(0, 3).join(' ') : cat.name}
                      {hasChildren && <ChevronDown className="w-3.5 h-3.5 opacity-40" />}
                    </Link>

                    {/* Mega dropdown */}
                    {hasChildren && megaOpen === cat.slug && (
                      <div
                        className="absolute top-full left-1/2 -translate-x-1/2 pt-2"
                        onMouseEnter={() => handleMegaEnter(cat.slug)}
                        onMouseLeave={handleMegaLeave}
                      >
                        <div className="bg-white rounded-xl shadow-[0_8px_40px_rgba(0,0,0,0.12)] border border-gray-100 p-5 min-w-[320px]">
                          <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-gray-400 mb-3 px-1">{cat.name}</p>

                          <div className="space-y-0.5">
                            <Link
                              href={`/shop/${cat.slug}`}
                              className="flex items-center justify-between px-3 py-2.5 rounded-lg text-[14px] font-medium text-[#E30613] hover:bg-red-50 transition-colors"
                              onClick={() => setMegaOpen(null)}
                            >
                              Se alle {cat.name.toLowerCase().split(' ').slice(0, 2).join(' ')}
                              <span className="text-[12px] text-gray-400">{cat.count}</span>
                            </Link>

                            <div className="w-full h-px bg-gray-100 my-1" />

                            {children.map((child) => (
                              <Link
                                key={child.id}
                                href={`/shop/${child.slug}`}
                                className="flex items-center justify-between px-3 py-2.5 rounded-lg text-[14px] text-[#1a1a1a] hover:bg-gray-50 hover:text-[#E30613] transition-colors group"
                                onClick={() => setMegaOpen(null)}
                              >
                                <span className="flex items-center gap-2">
                                  <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-[#E30613] transition-colors" />
                                  {child.name}
                                </span>
                                <span className="text-[12px] text-gray-400">{child.count}</span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              <Link
                href="/shop"
                className={`text-[13px] font-semibold tracking-wide uppercase transition-colors px-3 py-1.5 rounded-lg ${
                  location === '/shop' ? 'text-[#E30613]' : 'text-[#1a1a1a] hover:text-[#E30613]'
                }`}
              >
                Se alle
              </Link>
            </nav>

            {/* Right icons */}
            <div className="flex items-center gap-5">
              <button className="text-gray-400 hover:text-[#E30613] transition-colors">
                <Search className="w-5 h-5" />
              </button>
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
          <div className="lg:hidden bg-white border-t border-gray-100 shadow-lg max-h-[80vh] overflow-y-auto">
            <nav className="px-5 py-4 space-y-1">
              {parentCategories.map((cat) => {
                const children = getChildren(cat.id);
                return (
                  <div key={cat.id}>
                    <Link
                      href={`/shop/${cat.slug}`}
                      className={`block px-4 py-3 text-[15px] font-semibold rounded-lg transition-colors ${
                        location.includes(cat.slug) ? 'text-[#E30613] bg-red-50' : 'text-[#1a1a1a]'
                      }`}
                      onClick={() => setMobileOpen(false)}
                    >
                      {cat.name}
                      <span className="text-gray-400 font-normal ml-2 text-[13px]">({cat.count})</span>
                    </Link>
                    {children.length > 0 && (
                      <div className="ml-4 space-y-0.5">
                        {children.map((child) => (
                          <Link
                            key={child.id}
                            href={`/shop/${child.slug}`}
                            className="block px-4 py-2 text-[14px] text-gray-500 hover:text-[#E30613] rounded-lg transition-colors"
                            onClick={() => setMobileOpen(false)}
                          >
                            {child.name}
                            <span className="text-gray-400 ml-2 text-[12px]">({child.count})</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              <Link
                href="/shop"
                className="block px-4 py-3 text-[15px] font-semibold text-[#E30613] rounded-lg"
                onClick={() => setMobileOpen(false)}
              >
                Se alle produkter
              </Link>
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
