import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useCart } from '@/contexts/CartContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import {
  Minus,
  Plus,
  Trash2,
  CreditCard,
  Smartphone,
  FileText,
  Info,
  Check,
  ChevronRight,
  ShoppingBag,
} from 'lucide-react';

function formatPrice(price: number): string {
  return price.toLocaleString('da-DK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

type PaymentMethod = 'card' | 'mobilepay' | 'invoice';

interface ShippingForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  zip: string;
  city: string;
  country: string;
}

const emptyAddress: ShippingForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  company: '',
  address: '',
  zip: '',
  city: '',
  country: 'Danmark',
};

const inputClass =
  'w-full px-4 py-3 border border-gray-200 rounded-lg text-[15px] focus:outline-none focus:border-[#E30613] focus:ring-1 focus:ring-[#E30613]/20 transition-colors';
const labelClass = 'text-[14px] font-medium text-[#1a1a1a] mb-1.5 block';

export default function Checkout() {
  const [, navigate] = useLocation();
  const { items, updateQuantity, removeItem, totalPrice } = useCart();
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [shipping, setShipping] = useState<ShippingForm>(emptyAddress);
  const [billing, setBilling] = useState<ShippingForm>(emptyAddress);
  const [sameAddress, setSameAddress] = useState(true);
  const [discountCode, setDiscountCode] = useState('');

  const moms = totalPrice * 0.25;
  const totalInkl = totalPrice * 1.25;

  function getItemKey(item: { id: string; variant?: string }) {
    return item.variant ? `${item.id}-${item.variant}` : item.id;
  }

  /* ── Step indicator ─────────────────────────────────────── */
  function StepIndicator() {
    const steps = [
      { num: 1, label: 'Kurv' },
      { num: 2, label: 'Levering' },
      { num: 3, label: 'Betaling' },
    ];
    return (
      <div className="flex items-center justify-center gap-0 mb-10">
        {steps.map((s, i) => (
          <div key={s.num} className="flex items-center">
            <button
              onClick={() => s.num < step && setStep(s.num)}
              className={`flex items-center gap-2 ${s.num < step ? 'cursor-pointer' : 'cursor-default'}`}
            >
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  s.num === step
                    ? 'bg-[#E30613] text-white'
                    : s.num < step
                      ? 'bg-gray-100 text-gray-400'
                      : 'bg-gray-100 text-gray-300'
                }`}
              >
                {s.num < step ? <Check className="w-4 h-4" /> : s.num}
              </span>
              <span
                className={`text-sm font-medium hidden sm:inline ${
                  s.num === step
                    ? 'text-[#E30613] font-bold'
                    : s.num < step
                      ? 'text-gray-400'
                      : 'text-gray-300'
                }`}
              >
                {s.label}
              </span>
            </button>
            {i < steps.length - 1 && (
              <div
                className={`w-12 sm:w-20 h-px mx-3 ${
                  s.num < step ? 'bg-gray-400' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>
    );
  }

  /* ── Address form ───────────────────────────────────────── */
  function AddressForm({
    data,
    onChange,
    prefix,
  }: {
    data: ShippingForm;
    onChange: (d: ShippingForm) => void;
    prefix: string;
  }) {
    function upd(field: keyof ShippingForm) {
      return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        onChange({ ...data, [field]: e.target.value });
    }
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5">
        <div>
          <label htmlFor={`${prefix}-fn`} className={labelClass}>
            Fornavn <span className="text-[#E30613]">*</span>
          </label>
          <input
            id={`${prefix}-fn`}
            type="text"
            required
            value={data.firstName}
            onChange={upd('firstName')}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${prefix}-ln`} className={labelClass}>
            Efternavn <span className="text-[#E30613]">*</span>
          </label>
          <input
            id={`${prefix}-ln`}
            type="text"
            required
            value={data.lastName}
            onChange={upd('lastName')}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${prefix}-email`} className={labelClass}>
            Email <span className="text-[#E30613]">*</span>
          </label>
          <input
            id={`${prefix}-email`}
            type="email"
            required
            value={data.email}
            onChange={upd('email')}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${prefix}-phone`} className={labelClass}>
            Telefon <span className="text-[#E30613]">*</span>
          </label>
          <input
            id={`${prefix}-phone`}
            type="tel"
            required
            value={data.phone}
            onChange={upd('phone')}
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${prefix}-company`} className={labelClass}>
            Virksomhed
          </label>
          <input
            id={`${prefix}-company`}
            type="text"
            value={data.company}
            onChange={upd('company')}
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${prefix}-addr`} className={labelClass}>
            Adresse <span className="text-[#E30613]">*</span>
          </label>
          <input
            id={`${prefix}-addr`}
            type="text"
            required
            value={data.address}
            onChange={upd('address')}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${prefix}-zip`} className={labelClass}>
            Postnummer <span className="text-[#E30613]">*</span>
          </label>
          <input
            id={`${prefix}-zip`}
            type="text"
            required
            value={data.zip}
            onChange={upd('zip')}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${prefix}-city`} className={labelClass}>
            By <span className="text-[#E30613]">*</span>
          </label>
          <input
            id={`${prefix}-city`}
            type="text"
            required
            value={data.city}
            onChange={upd('city')}
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${prefix}-country`} className={labelClass}>
            Land
          </label>
          <select
            id={`${prefix}-country`}
            value={data.country}
            onChange={upd('country')}
            className={inputClass}
          >
            <option value="Danmark">Danmark</option>
            <option value="Sverige">Sverige</option>
            <option value="Norge">Norge</option>
            <option value="Tyskland">Tyskland</option>
          </select>
        </div>
      </div>
    );
  }

  /* ── Step 1: Cart ───────────────────────────────────────── */
  function StepCart() {
    if (items.length === 0) {
      return (
        <div className="text-center py-16">
          <ShoppingBag className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <p className="text-[20px] font-semibold text-[#1a1a1a] mb-2">
            Din kurv er tom
          </p>
          <p className="text-gray-500 mb-6">
            Du har ikke tilf&oslash;jet nogen produkter endnu.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 bg-[#E30613] hover:bg-[#C00511] text-white font-semibold py-3 px-8 rounded-lg transition-colors"
          >
            G&aring; til shop
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      );
    }

    return (
      <div>
        <h2 className="text-[24px] font-bold text-[#1a1a1a] mb-6">Din kurv</h2>
        <div className="space-y-4">
          {items.map((item) => {
            const key = getItemKey(item);
            return (
              <div
                key={key}
                className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-16 h-16 object-cover rounded-lg flex-shrink-0 bg-gray-50"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-medium text-[#1a1a1a] truncate">
                    {item.title}
                  </p>
                  {item.variant && (
                    <p className="text-[13px] text-gray-500">{item.variant}</p>
                  )}
                  <p className="text-[14px] text-gray-500 mt-0.5">
                    {formatPrice(item.price)} kr
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => updateQuantity(key, item.quantity - 1)}
                    className="w-8 h-8 flex items-center justify-center rounded-md border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5 text-gray-600" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) =>
                      updateQuantity(key, Math.max(1, parseInt(e.target.value) || 1))
                    }
                    className="w-10 h-8 text-center text-[14px] border border-gray-200 rounded-md focus:outline-none focus:border-[#E30613]"
                  />
                  <button
                    onClick={() => updateQuantity(key, item.quantity + 1)}
                    className="w-8 h-8 flex items-center justify-center rounded-md border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 text-gray-600" />
                  </button>
                </div>
                <p className="text-[15px] font-semibold text-[#1a1a1a] w-24 text-right">
                  {formatPrice(item.price * item.quantity)} kr
                </p>
                <button
                  onClick={() => removeItem(key)}
                  className="p-2 text-gray-400 hover:text-[#E30613] transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
          <span className="text-[15px] text-gray-500">Subtotal</span>
          <span className="text-[17px] font-semibold text-[#1a1a1a]">
            {formatPrice(totalPrice)} kr
          </span>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            onClick={() => setStep(2)}
            className="bg-[#E30613] hover:bg-[#C00511] text-white font-semibold py-3.5 px-8 rounded-lg transition-colors"
          >
            Forts&aelig;t til levering
          </button>
        </div>
      </div>
    );
  }

  /* ── Step 2: Shipping ───────────────────────────────────── */
  function StepShipping() {
    return (
      <div>
        <h2 className="text-[24px] font-bold text-[#1a1a1a] mb-6">
          Leveringsoplysninger
        </h2>

        <AddressForm data={shipping} onChange={setShipping} prefix="ship" />

        <div className="mt-6">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={sameAddress}
              onChange={(e) => setSameAddress(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-[#E30613] focus:ring-[#E30613]/20"
            />
            <span className="text-[14px] text-[#1a1a1a]">
              Faktureringsadresse er den samme som leveringsadresse
            </span>
          </label>
        </div>

        {!sameAddress && (
          <div className="mt-8">
            <h3 className="text-[18px] font-semibold text-[#1a1a1a] mb-4">
              Faktureringsadresse
            </h3>
            <AddressForm data={billing} onChange={setBilling} prefix="bill" />
          </div>
        )}

        <div className="mt-8 flex items-center justify-between">
          <button
            onClick={() => setStep(1)}
            className="border border-gray-200 text-[#1a1a1a] font-medium py-3.5 px-8 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Tilbage
          </button>
          <button
            onClick={() => setStep(3)}
            className="bg-[#E30613] hover:bg-[#C00511] text-white font-semibold py-3.5 px-8 rounded-lg transition-colors"
          >
            Forts&aelig;t til betaling
          </button>
        </div>
      </div>
    );
  }

  /* ── Step 3: Payment ────────────────────────────────────── */
  function StepPayment() {
    const methods: { key: PaymentMethod; label: string; icon: React.ReactNode }[] = [
      { key: 'card', label: 'Betalingskort', icon: <CreditCard className="w-5 h-5" /> },
      { key: 'mobilepay', label: 'MobilePay', icon: <Smartphone className="w-5 h-5" /> },
      { key: 'invoice', label: 'Faktura', icon: <FileText className="w-5 h-5" /> },
    ];

    return (
      <div>
        <h2 className="text-[24px] font-bold text-[#1a1a1a] mb-6">Betaling</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
          {methods.map((m) => (
            <button
              key={m.key}
              onClick={() => setPaymentMethod(m.key)}
              className={`flex items-center gap-3 p-4 rounded-lg border-2 transition-colors ${
                paymentMethod === m.key
                  ? 'border-[#E30613] bg-red-50/30'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <span
                className={
                  paymentMethod === m.key ? 'text-[#E30613]' : 'text-gray-500'
                }
              >
                {m.icon}
              </span>
              <span
                className={`text-[14px] font-medium ${
                  paymentMethod === m.key ? 'text-[#E30613]' : 'text-[#1a1a1a]'
                }`}
              >
                {m.label}
              </span>
            </button>
          ))}
        </div>

        {paymentMethod === 'card' && (
          <div className="space-y-4 mb-6">
            <div>
              <label className={labelClass}>Kortnummer</label>
              <input
                type="text"
                placeholder="1234 5678 9012 3456"
                disabled
                className={`${inputClass} bg-gray-50 cursor-not-allowed`}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Udl&oslash;bsdato</label>
                <input
                  type="text"
                  placeholder="MM/&Aring;&Aring;"
                  disabled
                  className={`${inputClass} bg-gray-50 cursor-not-allowed`}
                />
              </div>
              <div>
                <label className={labelClass}>CVV</label>
                <input
                  type="text"
                  placeholder="123"
                  disabled
                  className={`${inputClass} bg-gray-50 cursor-not-allowed`}
                />
              </div>
            </div>
            <p className="text-[13px] text-gray-400">
              Kortfelterne er deaktiverede indtil betalingsintegration er implementeret.
            </p>
          </div>
        )}

        <div className="flex items-start gap-3 p-4 rounded-lg bg-blue-50/60 border border-blue-100 mb-8">
          <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-[14px] text-blue-700 leading-relaxed">
            Betalingsintegration er under ops&aelig;tning. Din ordre registreres og vi
            kontakter dig med betalingsoplysninger.
          </p>
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={() => setStep(2)}
            className="border border-gray-200 text-[#1a1a1a] font-medium py-3.5 px-8 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Tilbage
          </button>
          <button
            onClick={() => navigate('/ordre-bekraeftelse')}
            className="bg-[#E30613] hover:bg-[#C00511] text-white font-semibold py-3.5 px-8 rounded-lg transition-colors"
          >
            Afgiv ordre
          </button>
        </div>
      </div>
    );
  }

  /* ── Order summary sidebar ──────────────────────────────── */
  function OrderSummary() {
    return (
      <div
        className="bg-white rounded-xl border border-gray-200 p-6"
        style={{ position: 'sticky', top: 'calc(var(--header-h, 124px) + 24px)' }}
      >
        <h3 className="text-[18px] font-bold text-[#1a1a1a] mb-4">Din ordre</h3>

        {items.length > 0 && (
          <div className="space-y-3 mb-4">
            {items.map((item) => {
              const key = getItemKey(item);
              return (
                <div key={key} className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-10 h-10 object-cover rounded-md flex-shrink-0 bg-gray-50"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-[#1a1a1a] truncate">
                      {item.title}
                    </p>
                    <p className="text-[12px] text-gray-500">
                      {item.quantity} &times; {formatPrice(item.price)} kr
                    </p>
                  </div>
                  <p className="text-[13px] font-medium text-[#1a1a1a] flex-shrink-0">
                    {formatPrice(item.price * item.quantity)} kr
                  </p>
                </div>
              );
            })}
          </div>
        )}

        <div className="border-t border-gray-100 pt-4 mb-4">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Rabatkode"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:border-[#E30613]"
            />
            <button className="px-4 py-2 border border-gray-200 rounded-lg text-[13px] font-medium text-[#1a1a1a] hover:bg-gray-50 transition-colors">
              Tilf&oslash;j
            </button>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-4 space-y-2.5">
          <div className="flex justify-between text-[14px]">
            <span className="text-gray-500">Subtotal (ekskl. moms)</span>
            <span className="text-[#1a1a1a]">{formatPrice(totalPrice)} kr</span>
          </div>
          <div className="flex justify-between text-[14px]">
            <span className="text-gray-500">Moms (25%)</span>
            <span className="text-[#1a1a1a]">{formatPrice(moms)} kr</span>
          </div>
          <div className="flex justify-between text-[14px]">
            <span className="text-gray-500">Fragt</span>
            <span className="text-[#1a1a1a]">Beregnes</span>
          </div>
          <div className="border-t border-gray-100 pt-3 flex justify-between">
            <span className="text-[16px] font-bold text-[#1a1a1a]">
              Total (inkl. moms)
            </span>
            <span className="text-[18px] font-bold text-[#1a1a1a]">
              {formatPrice(totalInkl)} kr
            </span>
          </div>
        </div>
      </div>
    );
  }

  /* ── Render ─────────────────────────────────────────────── */
  return (
    <>
      <Header />
      <main
        className="min-h-screen bg-[#f9f9f9]"
        style={{ paddingTop: 'var(--header-h, 124px)' }}
      >
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 py-10">
          <StepIndicator />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7">
              <div className="bg-white rounded-xl border border-gray-100 p-6 sm:p-8">
                {step === 1 && <StepCart />}
                {step === 2 && <StepShipping />}
                {step === 3 && <StepPayment />}
              </div>
            </div>
            <div className="lg:col-span-5">
              <OrderSummary />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
