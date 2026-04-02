import { Link } from 'wouter';
import { Phone, Mail, MapPin, ArrowRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#111111] text-gray-400">
      <div className="max-w-[1260px] mx-auto px-5 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div>
            <span className="text-2xl font-bold text-white mb-4 block tracking-tight">impetu</span>
            <p className="text-[15px] leading-relaxed text-gray-500">
              Din specialist i udstyr og tilbehør til gravemaskiner, minilæssere og meget mere. Kvalitetsværktøj til professionelle.
            </p>
          </div>

          <div>
            <h4 className="text-[14px] font-semibold text-gray-300 uppercase tracking-wider mb-4">Sider</h4>
            <div className="space-y-3">
              {[
                { label: 'Shop', href: '/shop' },
                { label: 'Om os', href: '/om-os' },
                { label: 'Kontakt', href: '/kontakt' },
              ].map((l) => (
                <Link key={l.label} href={l.href} className="block text-[15px] text-gray-500 hover:text-white transition-colors">{l.label}</Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-[14px] font-semibold text-gray-300 uppercase tracking-wider mb-4">Kontakt</h4>
            <div className="space-y-3 text-[15px]">
              <a href="tel:+4521479746" className="flex items-center gap-2 text-[#E30613] font-medium hover:text-[#ff4d57] transition-colors">
                <Phone className="w-4 h-4" /> +45 21 47 97 46
              </a>
              <a href="mailto:mk@impetu.dk" className="flex items-center gap-2 hover:text-white transition-colors">
                <Mail className="w-4 h-4" /> mk@impetu.dk
              </a>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>Bromøllevej 21a<br />DK-8830 Tjele</span>
              </div>
              <p className="text-gray-600 text-[13px]">CVR: 35030476</p>
            </div>
          </div>

          <div>
            <h4 className="text-[14px] font-semibold text-gray-300 uppercase tracking-wider mb-4">Udforsk vores sortiment</h4>
            <p className="text-[15px] text-gray-500 leading-relaxed mb-5">
              Se vores udvalg af professionelt udstyr til entreprenørmaskiner.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-[#E30613] text-white text-[14px] font-semibold px-6 py-3 rounded-lg hover:bg-[#C00511] transition-all"
            >
              Se produkter <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="max-w-[1260px] mx-auto px-5 sm:px-6 py-4">
          <p className="text-[13px] text-gray-600">&copy; 2026 Impetu ApS. Alle rettigheder forbeholdes.</p>
        </div>
      </div>
    </footer>
  );
}
