import { useState, useEffect, useRef } from 'react';
import { Link } from 'wouter';
import { Loader2, ArrowRight, Phone, ChevronRight, ArrowUpRight, ShoppingCart } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SmartImage from '@/components/SmartImage';
import { useCart } from '@/contexts/CartContext';

interface Product {
  id: number;
  title: string;
  sku: string;
  price: number;
  currency: string;
  image: string;
  images: string[];
  category: string;
  categorySlug: string;
  description: string;
  url: string;
}

interface Category {
  id: number;
  slug: string;
  name: string;
  image: string;
  count: number;
  url: string;
  parentId: number | null;
}

function formatPrice(price: number): string {
  return price.toLocaleString('da-DK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setV(true); }, { threshold: 0.08 });
    obs.observe(el); return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={`transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${v ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => { document.title = 'Impetu ApS — Redskaber til gravemaskiner, minilæssere og mere'; }, []);

  useEffect(() => {
    (async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/categories'),
        ]);
        const prodData = await prodRes.json();
        const catData = await catRes.json();
        if (Array.isArray(prodData)) setProducts(prodData);
        if (Array.isArray(catData)) setCategories(catData);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  const topCategories = categories
    .filter((c) => c.parentId === null)
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  // Pick 6 diverse products (one from each category) for hero collage
  const heroProducts = (() => {
    const seen = new Set<string>();
    const diverse: Product[] = [];
    for (const p of products) {
      if (!seen.has(p.categorySlug) && p.image) {
        seen.add(p.categorySlug);
        diverse.push(p);
        if (diverse.length >= 6) break;
      }
    }
    // Fill remaining slots if needed
    if (diverse.length < 6) {
      for (const p of products) {
        if (!diverse.includes(p) && p.image) {
          diverse.push(p);
          if (diverse.length >= 6) break;
        }
      }
    }
    return diverse;
  })();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      {/* ═══ HERO ═══ */}
      <section className="relative overflow-hidden">
        <div className="relative min-h-[100vh] flex items-center justify-center">
          {/* Background: 6-product collage grid */}
          <div className="absolute inset-[-2px] grid grid-cols-3 grid-rows-2" style={{ gap: 0 }}>
            {heroProducts.map((p) => (
              <div key={p.id} className="overflow-hidden">
                <img
                  src={p.image}
                  alt=""
                  className="w-full h-full object-cover"
                  loading="eager"
                />
              </div>
            ))}
            {/* Fallback while loading */}
            {heroProducts.length === 0 && <div className="col-span-3 row-span-2 bg-gray-800" />}
          </div>

          {/* Dark overlay for readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30" />

          {/* Hero text content */}
          <div className="relative z-10 text-center max-w-4xl mx-auto px-6 pt-[100px] pb-32">
            <p className="text-[#E30613] text-[14px] font-medium tracking-[0.25em] uppercase mb-6 animate-fade-in">
              Impetu ApS — Tjele
            </p>
            <h1 className="text-white text-[48px] sm:text-[64px] lg:text-[80px] font-bold leading-[1.05] mb-4 animate-fade-in-up">
              Redskaber til dit behov
            </h1>
            <p className="text-white/60 text-[18px] max-w-xl mx-auto mb-8 animate-fade-in-up">
              Kvalitetsredskaber til gravemaskiner, minilæssere og meget mere
            </p>
            <div className="flex flex-wrap justify-center gap-3 animate-fade-in-up-delay">
              <Link href="/shop"
                className="group inline-flex items-center gap-2.5 bg-[#E30613] text-white text-[16px] font-semibold px-10 py-4.5 rounded-lg hover:bg-[#C00511] transition-all duration-300 shadow-[0_4px_20px_rgba(227,6,19,0.3)]">
                Se produkter <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform duration-300" />
              </Link>
              <a href="tel:+4521479746"
                className="inline-flex items-center gap-2.5 bg-white/[0.08] backdrop-blur-md text-white text-[16px] font-semibold px-10 py-4.5 rounded-lg border border-white/[0.15] hover:bg-white/[0.15] transition-all duration-300">
                <Phone className="w-4.5 h-4.5" /> Ring til os
              </a>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-44 bg-gradient-to-t from-white via-white/90 to-transparent z-10" />
      </section>

      {/* ═══ CATEGORIES ═══ */}
      <section className="pt-6 pb-20 lg:pb-28">
        <div className="max-w-[1260px] mx-auto px-5 sm:px-6">
          <Reveal>
            <div className="mb-10">
              <p className="text-[#E30613] text-[13px] font-semibold tracking-[0.2em] uppercase mb-2">Kategorier</p>
              <h2 className="text-[32px] lg:text-[40px] font-bold text-[#1a1a1a]">Shop efter kategori</h2>
            </div>
          </Reveal>
          <div className={`grid grid-cols-1 sm:grid-cols-2 ${topCategories.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-5`}>
            {topCategories.map((cat, i) => (
              <Reveal key={cat.id} delay={i * 100}>
                <Link href={`/shop?kategori=${cat.slug}`} className="group relative aspect-[16/11] rounded-xl overflow-hidden block">
                  {cat.image ? (
                    <SmartImage src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-[800ms] ease-out" />
                  ) : (
                    <div className="w-full h-full bg-gray-200" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent group-hover:from-black/85 transition-all duration-500" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <p className="text-white/40 text-[12px] font-medium tracking-[0.15em] uppercase mb-2">{cat.count} produkter</p>
                    <p className="text-white font-bold text-[24px] leading-tight mb-1">{cat.name}</p>
                  </div>
                  <div className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-300">
                    <ArrowUpRight className="w-4.5 h-4.5 text-white" />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ POPULÆRE PRODUKTER ═══ */}
      <section className="py-20 lg:py-28 bg-[#F5F5F3]">
        <div className="max-w-[1260px] mx-auto px-5 sm:px-6">
          <Reveal>
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-[#E30613] text-[13px] font-semibold tracking-[0.2em] uppercase mb-2">Udvalgte</p>
                <h2 className="text-[32px] lg:text-[40px] font-bold text-[#1a1a1a]">Populære produkter</h2>
              </div>
              <Link href="/shop" className="text-[15px] font-medium text-[#E30613] hover:text-[#C00511] flex items-center gap-1.5 transition-colors group">
                Se alle <ChevronRight className="w-4.5 h-4.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </Reveal>
          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="w-5 h-5 animate-spin text-gray-300" /></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {products.slice(0, 8).map((p, i) => (
                <Reveal key={p.id} delay={i * 50}>
                  <div className="group block">
                    <div className="bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all duration-300">
                      <Link href={`/produkt/${p.id}`}>
                        <div className="aspect-[4/3] relative overflow-hidden bg-gray-100">
                          {p.image ? (
                            <SmartImage src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          ) : <div className="w-full h-full bg-gray-100" />}
                        </div>
                      </Link>
                      <div className="p-4">
                        <p className="text-[11px] text-[#E30613] font-semibold tracking-[0.1em] uppercase mb-1.5">{p.category}</p>
                        <Link href={`/produkt/${p.id}`}>
                          <h3 className="text-[15px] font-semibold text-[#1a1a1a] leading-snug mb-3 line-clamp-2 hover:text-[#E30613] transition-colors">{p.title}</h3>
                        </Link>
                        <div className="flex items-end justify-between pt-3 border-t border-gray-100">
                          <div>
                            <p className="text-[18px] font-bold text-[#1a1a1a] tracking-tight">{formatPrice(p.price)} DKK</p>
                            <p className="text-[11px] text-gray-400 mt-0.5">(ekskl. moms)</p>
                          </div>
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              addItem({
                                id: String(p.id),
                                title: p.title,
                                price: p.price,
                                image: p.image,
                                sku: p.sku,
                              });
                            }}
                            className="inline-flex items-center gap-1.5 bg-[#E30613] text-white text-[13px] font-semibold px-4 py-2 rounded-lg hover:bg-[#C00511] transition-all duration-200"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" /> KØB
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="max-w-[1260px] mx-auto px-5 sm:px-6">
          <div className="flex flex-wrap justify-center gap-16 lg:gap-32">
            {[
              { value: `${products.length || '100'}+`, label: 'Produkter i shoppen' },
              { value: `${categories.length || '10'}+`, label: 'Kategorier' },
              { value: '100%', label: 'Direkte levering' },
            ].map((s, i) => (
              <Reveal key={s.label} delay={i * 120}>
                <div className="text-center">
                  <p className="text-[#E30613] text-[56px] lg:text-[72px] font-bold leading-none">{s.value}</p>
                  <p className="text-gray-400 text-[14px] font-medium mt-3 tracking-wide">{s.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ OM OS ═══ */}
      <section className="py-20 lg:py-28 bg-[#F5F5F3]">
        <div className="max-w-[1260px] mx-auto px-5 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <Reveal>
              <div className="grid grid-cols-2 gap-3">
                {products.slice(8, 12).map((p) => (
                  <Link key={p.id} href={`/produkt/${p.id}`} className="group aspect-square rounded-xl overflow-hidden bg-gray-100">
                    <img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                  </Link>
                ))}
              </div>
            </Reveal>
            <Reveal delay={150}>
              <div>
                <p className="text-[#E30613] text-[13px] font-semibold tracking-[0.2em] uppercase mb-3">Om Impetu ApS</p>
                <h2 className="text-[32px] lg:text-[40px] font-bold text-[#1a1a1a] mb-6 leading-tight">
                  Specialister i<br />kvalitetsredskaber
                </h2>
                <p className="text-[17px] text-gray-500 leading-[1.8] mb-4">
                  Impetu ApS er specialister i redskaber til gravemaskiner, minilæssere, traktorer og rendegravere. Vi leverer kvalitetsredskaber direkte til dig fra vores base i Tjele.
                </p>
                <p className="text-[17px] text-gray-500 leading-[1.8] mb-10">
                  Vi har et bredt sortiment af redskaber til alle behov — fra skovle og gribere til hydrauliske hamre og roterende redskaber.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link href="/shop"
                    className="inline-flex items-center gap-2.5 bg-[#E30613] text-white text-[16px] font-semibold px-8 py-4 rounded-lg hover:bg-[#C00511] transition-all duration-300">
                    Se produkter <ArrowRight className="w-4.5 h-4.5" />
                  </Link>
                  <Link href="/kontakt"
                    className="inline-flex items-center gap-2.5 border border-gray-200 text-[#1a1a1a] text-[16px] font-semibold px-8 py-4 rounded-lg hover:bg-white hover:border-gray-300 transition-all duration-300">
                    Kontakt os <ArrowRight className="w-4.5 h-4.5" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="py-20 lg:py-28 bg-[#141414] relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        <div className="max-w-[1260px] mx-auto px-5 sm:px-6 text-center relative">
          <Reveal>
            <h2 className="text-[34px] lg:text-[48px] font-bold text-white mb-5 leading-tight">
              Har du brug for specialredskaber?
            </h2>
            <p className="text-white/35 text-[16px] max-w-md mx-auto mb-10 leading-relaxed">
              Kontakt os for en uforpligtende snak om dine behov
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/shop"
                className="group inline-flex items-center gap-2.5 bg-[#E30613] text-white text-[16px] font-semibold px-10 py-4.5 rounded-lg hover:bg-[#C00511] transition-all duration-300 shadow-[0_4px_20px_rgba(227,6,19,0.3)]">
                Se produkter <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform duration-300" />
              </Link>
              <a href="tel:+4521479746"
                className="inline-flex items-center gap-2.5 border border-white/10 text-white text-[16px] font-semibold px-10 py-4.5 rounded-lg hover:bg-white/[0.06] transition-all duration-300">
                <Phone className="w-4.5 h-4.5" /> +45 21 47 97 46
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}
