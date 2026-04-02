import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'wouter';
import { Check, ArrowRight } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

function formatPrice(price: number): string {
  return price.toLocaleString('da-DK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function OrderConfirmation() {
  const { items, clearCart } = useCart();
  const [, setLocation] = useLocation();
  const savedItems = useRef(items);
  const orderNumber = useRef(`#IMP-${Date.now().toString(36).toUpperCase()}`);

  useEffect(() => {
    if (savedItems.current.length === 0) {
      setLocation('/shop');
      return;
    }
    clearCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cartItems = savedItems.current;

  if (cartItems.length === 0) {
    return null;
  }

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const moms = subtotal * 0.25;
  const total = subtotal + moms;

  return (
    <>
      <Header />
      <main
        className="min-h-screen bg-gray-50"
        style={{ paddingTop: 'var(--header-h, 124px)' }}
      >
        <div className="mx-auto max-w-[600px] px-4 py-12">
          {/* Success icon */}
          <div className="flex justify-center mb-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
              <Check className="h-10 w-10 text-green-600" strokeWidth={3} />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-center text-[32px] font-bold text-[#1a1a1a] mb-2">
            Tak for din ordre!
          </h1>

          {/* Subtitle */}
          <p className="text-center text-gray-500 mb-4">
            Vi har modtaget din ordre og sender dig en bekræftelse på email.
          </p>

          {/* Order number badge */}
          <div className="flex justify-center mb-8">
            <span className="inline-block rounded-full bg-gray-200 px-4 py-1.5 text-sm font-medium text-gray-600">
              {orderNumber.current}
            </span>
          </div>

          {/* Order summary card */}
          <div className="rounded-lg border border-gray-200 bg-white p-6 mb-8">
            <div className="space-y-3">
              {cartItems.map((item) => {
                const key = item.variant ? `${item.id}-${item.variant}` : item.id;
                return (
                  <div key={key} className="flex items-center justify-between text-sm">
                    <span className="text-[#1a1a1a]">{item.title}</span>
                    <span className="text-gray-500 whitespace-nowrap ml-4">
                      {item.quantity} &times; {formatPrice(item.price)} kr
                    </span>
                  </div>
                );
              })}
            </div>

            <hr className="my-4 border-gray-200" />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal (ekskl. moms)</span>
                <span className="text-[#1a1a1a]">{formatPrice(subtotal)} kr</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Moms (25%)</span>
                <span className="text-[#1a1a1a]">{formatPrice(moms)} kr</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-200 font-bold text-base">
                <span className="text-[#1a1a1a]">Total (inkl. moms)</span>
                <span className="text-[#1a1a1a]">{formatPrice(total)} kr</span>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E30613] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#C00511]"
            >
              Fortsæt shopping
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-medium text-[#1a1a1a] transition-colors hover:bg-gray-50"
            >
              Gå til forsiden
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
