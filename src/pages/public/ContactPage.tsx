import { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';
import { usePageTitle, usePageMeta } from '@/hooks/usePageMeta';
import { Input, Textarea, FieldWrap } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { supabase } from '@/lib/supabase';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactPage() {
  const { settings } = useSettings();
  usePageTitle('Contact');
  usePageMeta('Get in touch with Crochetting Your World. Ask about custom orders, availability or anything handmade.');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendError(null);
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Please enter your name.';
    if (!email.trim() || !EMAIL_RE.test(email.trim())) errs.email = 'Please enter a valid email address.';
    if (!message.trim()) errs.message = 'Please enter a message.';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-enquiry-email`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            customer_name: name.trim(),
            customer_email: email.trim(),
            message: message.trim(),
            website,
          }),
        },
      );
      if (!response.ok) {
        setSendError('Could not send your message. Please try again or email us directly.');
        return;
      }
      setSent(true);
    } catch {
      setSendError('Network problem. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="border-b border-stone-100 bg-stone-50/60">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h1 className="font-serif text-4xl text-stone-900">Get in Touch</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-500">
            Questions about a piece, a custom order, or anything else? Send a message — every note is
            read by the maker and answered personally.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <h2 className="font-serif text-2xl text-stone-900">Contact Details</h2>
            <ul className="mt-6 space-y-5">
              {settings.contact_email && (
                <li className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-800/5 text-teal-800">
                    <Mail className="h-4.5 w-4.5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-stone-900">Email</p>
                    <a href={`mailto:${settings.contact_email}`} className="text-sm text-stone-500 transition hover:text-teal-800">
                      {settings.contact_email}
                    </a>
                  </div>
                </li>
              )}
              {settings.phone && (
                <li className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-800/5 text-teal-800">
                    <Phone className="h-4.5 w-4.5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-stone-900">Phone</p>
                    <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="text-sm text-stone-500 transition hover:text-teal-800">
                      {settings.phone}
                    </a>
                  </div>
                </li>
              )}
              {settings.address && (
                <li className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-800/5 text-teal-800">
                    <MapPin className="h-4.5 w-4.5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-stone-900">Studio</p>
                    <p className="text-sm text-stone-500">{settings.address}</p>
                  </div>
                </li>
              )}
              <li className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-800/5 text-teal-800">
                  <Clock className="h-4.5 w-4.5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-medium text-stone-900">Response Time</p>
                  <p className="text-sm text-stone-500">Usually within 1–2 business days.</p>
                </div>
              </li>
            </ul>
            {!settings.contact_email && !settings.phone && !settings.address && (
              <p className="mt-6 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4 text-sm text-stone-500">
                Contact details are being updated. Please use the message form in the meantime.
              </p>
            )}
          </div>

          <div className="lg:col-span-3">
            {sent ? (
              <div className="flex h-full items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50 p-10 text-center">
                <div>
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden />
                  <h2 className="mt-4 font-serif text-2xl text-emerald-900">Message sent</h2>
                  <p className="mt-2 text-sm text-emerald-800">
                    Thank you for reaching out. We will reply to {email} shortly.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
                <h2 className="font-serif text-2xl text-stone-900">Send a Message</h2>
                <div className="mt-6 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Input
                      id="contact-name"
                      label="Your Name"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      error={errors.name}
                    />
                    <Input
                      id="contact-email"
                      label="Email Address"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      error={errors.email}
                    />
                  </div>
                  <FieldWrap label="Message" htmlFor="contact-message" error={errors.message} required>
                    <Textarea
                      id="contact-message"
                      label="Message"
                      rows={6}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      error={errors.message}
                    />
                  </FieldWrap>
                  <div className="hidden" aria-hidden>
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                  {sendError && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
                      {sendError}
                    </div>
                  )}
                  <Button type="submit" loading={submitting}>
                    <Send className="h-4 w-4" aria-hidden />
                    Send Message
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

// keep supabase import used for tree-shaking clarity in dev
void supabase;
