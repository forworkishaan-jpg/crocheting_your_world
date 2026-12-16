import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Send, Loader2 } from 'lucide-react';
import { FieldWrap, Input, Textarea } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';

interface EnquiryFormProps {
  product: { id: string; name: string; sku: string | null };
  initialMessage: string;
  onSuccess: () => void;
}

interface FieldErrors {
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  quantity?: string;
  message?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FUNCTIONS_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-enquiry-email`;

export function EnquiryForm({ product, initialMessage, onSuccess }: EnquiryFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [quantity, setQuantity] = useState('');
  const [message, setMessage] = useState(initialMessage);
  const [website, setWebsite] = useState(''); // honeypot
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  useEffect(() => {
    setMessage(initialMessage);
  }, [initialMessage]);

  const characterCount = useMemo(() => message.length, [message]);

  const validate = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (!name.trim()) errs.customer_name = 'Please enter your name.';
    else if (name.trim().length > 120) errs.customer_name = 'Name is too long.';
    if (!email.trim()) errs.customer_email = 'Please enter your email address.';
    else if (!EMAIL_RE.test(email.trim())) errs.customer_email = 'Please enter a valid email address.';
    if (phone.trim() && phone.trim().length > 40) errs.customer_phone = 'Phone number is too long.';
    if (quantity.trim()) {
      const q = Number(quantity);
      if (!Number.isFinite(q) || q < 1) errs.quantity = 'Quantity must be a positive number.';
    }
    if (!message.trim()) errs.message = 'Please add a short message.';
    else if (message.length > 5000) errs.message = 'Message is too long (max 5000 characters).';
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setWarning(null);

    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const response = await fetch(FUNCTIONS_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer_name: name.trim(),
          customer_email: email.trim(),
          customer_phone: phone.trim() || null,
          quantity: quantity.trim() ? Number(quantity) : null,
          message: message.trim(),
          product_id: product.id,
          website, // honeypot field
        }),
      });

      if (!response.ok) {
        let msg = 'Could not send your enquiry. Please try again.';
        try {
          const body = await response.json();
          if (body?.fields) setErrors(body.fields);
          if (body?.error) msg = body.error;
        } catch {
          // keep generic message
        }
        setServerError(msg);
        return;
      }

      const body = await response.json();
      if (body?.warning) {
        setWarning(body.warning);
        window.setTimeout(onSuccess, 3500);
      } else {
        onSuccess();
      }
    } catch {
      setServerError('Network problem. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (warning) {
    return (
      <div className="space-y-4">
        <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden />
          <div>
            <p className="font-medium text-amber-900">Enquiry saved</p>
            <p className="mt-1 text-sm text-amber-800">{warning}</p>
          </div>
        </div>
        <Button variant="outline" onClick={onSuccess} className="w-full">
          Close
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="rounded-xl bg-stone-50 px-4 py-3">
        <p className="text-sm text-stone-600">
          Product: <span className="font-medium text-stone-900">{product.name}</span>
        </p>
        <p className="mt-0.5 text-xs text-stone-500">Product Code: {product.sku || 'N/A'}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="enquiry-name"
          label="Your Name"
          required
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.customer_name}
        />
        <Input
          id="enquiry-email"
          label="Email Address"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.customer_email}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="enquiry-phone"
          label="Phone (optional)"
          type="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={errors.customer_phone}
        />
        <Input
          id="enquiry-quantity"
          label="Quantity (optional)"
          type="number"
          min={1}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          error={errors.quantity}
        />
      </div>

      <FieldWrap label="Message" htmlFor="enquiry-message" error={errors.message} required>
        <textarea
          id="enquiry-message"
          rows={9}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={!!errors.message}
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-stone-900 transition focus:outline-none focus:ring-2 focus:ring-teal-600/30 ${
            errors.message ? 'border-red-400 focus:border-red-500' : 'border-stone-300 focus:border-teal-700'
          }`}
        />
        <p className="mt-1 text-right text-xs text-stone-400">{characterCount} / 5000</p>
      </FieldWrap>

      {/* honeypot field, hidden from real users */}
      <div className="hidden" aria-hidden>
        <label htmlFor="enquiry-website">Website</label>
        <input
          id="enquiry-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {serverError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {serverError}
        </div>
      )}

      <Button type="submit" loading={submitting} className="w-full" size="lg">
        {submitting ? (
          'Sending…'
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden />
            Send Enquiry
          </>
        )}
      </Button>
      <p className="text-center text-xs text-stone-400">
        We usually reply within 1–2 business days.
      </p>
    </form>
  );
}

export function EnquirySubmitting() {
  return (
    <div className="flex flex-col items-center gap-3 py-10">
      <Loader2 className="h-6 w-6 animate-spin text-teal-700" aria-hidden />
      <p className="text-sm text-stone-500">Sending your enquiry…</p>
    </div>
  );
}
