import { useEffect } from 'react';
import { Phone, Mail, MapPin, Clock, User, Building2 } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const contactDetails = [
  {
    icon: Phone,
    label: 'Telefon',
    content: (
      <a href="tel:+4521479746" className="text-foreground hover:underline text-lg font-semibold">
        +45 21 47 97 46
      </a>
    ),
    sub: 'Ring eller send en SMS',
  },
  {
    icon: Mail,
    label: 'Email',
    content: (
      <a href="mailto:mk@impetu.dk" className="text-foreground hover:underline">
        mk@impetu.dk
      </a>
    ),
    sub: 'Vi svarer hurtigst muligt',
  },
  {
    icon: MapPin,
    label: 'Adresse',
    content: (
      <span className="text-foreground font-medium">
        Bromøllevej 21a, 8830 Tjele
      </span>
    ),
    sub: 'Kom og besøg os',
  },
  {
    icon: Clock,
    label: 'Åbningstider',
    content: (
      <span className="text-foreground font-medium">Åben efter aftale</span>
    ),
    sub: 'Ring for fremvisning',
  },
  {
    icon: User,
    label: 'Kontaktperson',
    content: <span className="text-foreground font-medium">Martin Kjeldsen</span>,
    sub: 'Ejer',
  },
  {
    icon: Building2,
    label: 'CVR',
    content: <span className="text-foreground font-medium">35030476</span>,
    sub: 'Impetu ApS',
  },
];

export default function Contact() {
  useEffect(() => {
    document.title = 'Kontakt os - Impetu ApS | Tjele - Tlf: 21 47 97 46';
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero with background image */}
        <section className="relative h-[70vh] min-h-[450px] overflow-hidden">
          <img
            src="/hero-drone.jpg"
            alt="Impetu ApS"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1a2332]/90 via-[#1a2332]/70 to-[#1a2332]/40" />

          <div className="relative h-full flex flex-col justify-center max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
            <p className="text-sm uppercase tracking-widest text-white/50 font-semibold mb-3">
              Vi er altid klar
            </p>
            <h1
              className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.1] tracking-tight"
              data-testid="text-page-title"
            >
              Kontakt os
            </h1>
            <p className="mt-4 text-lg text-white/70 max-w-xl">
              Ring eller skriv -- vi svarer hurtigt
            </p>
          </div>
        </section>

        {/* Content */}
        <section className="py-20 lg:py-28">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
            <div className="grid lg:grid-cols-2 gap-16 lg:gap-24">
              {/* Contact details */}
              <div>
                <p className="text-sm uppercase tracking-widest text-gray-500 font-semibold mb-4">
                  Kontaktoplysninger
                </p>
                <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-10">
                  Få fat i os
                </h2>

                <div className="space-y-6">
                  {contactDetails.map((item) => (
                    <div key={item.label} className="flex items-start gap-4 p-4 rounded-lg hover:bg-[#f5f7fa] transition-colors">
                      <div className="w-12 h-12 bg-navy/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <item.icon className="w-5 h-5 text-navy" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                          {item.label}
                        </div>
                        {item.content}
                        {item.sub && (
                          <div className="text-sm text-muted-foreground mt-0.5">{item.sub}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Map */}
              <div>
                <p className="text-sm uppercase tracking-widest text-gray-500 font-semibold mb-4">
                  Find vej
                </p>
                <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-10">
                  Besøg os i Tjele
                </h2>
                <div className="aspect-[4/3] bg-slate-100 rounded-lg overflow-hidden shadow-sm">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2260!2d9.485!3d56.488!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sBrom%C3%B8llevej+21a%2C+8830+Tjele!5e0!3m2!1sda!2sdk"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Impetu ApS lokation"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
