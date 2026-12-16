import { useCallback, useEffect, useRef, useState } from 'react';
import { Building2, Mail, Phone, MapPin, UploadCloud, Loader2, Send } from 'lucide-react';
import { supabase, publicImageUrl, SITE_URL } from '@/lib/supabase';
import { useSettings, DEFAULT_SETTINGS } from '@/hooks/useSettings';
import { usePageTitle } from '@/hooks/usePageMeta';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { Spinner } from '@/components/ui/Skeleton';
import { useToasts, ToastContainer } from '@/components/ui/Toast';
import type { SocialLinks } from '@/lib/types';

const socialFields: { key: keyof SocialLinks; label: string; placeholder: string }[] = [
  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/yourshop' },
  { key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/yourshop' },
  { key: 'pinterest', label: 'Pinterest', placeholder: 'https://pinterest.com/yourshop' },
  { key: 'etsy', label: 'Etsy shop', placeholder: 'https://etsy.com/shop/yourshop' },
  { key: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@yourshop' },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AdminSettingsPage() {
  usePageTitle('Site Settings');
  const { settings, loading, refresh } = useSettings();
  const { toasts, push, dismiss } = useToasts();

  const [form, setForm] = useState({
    business_name: '',
    business_description: '',
    contact_email: '',
    phone: '',
    address: '',
    about_content: '',
    footer_text: '',
  });
  const [socialLinks, setSocialLinks] = useState<SocialLinks>({});
  const [logoPath, setLogoPath] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [logoBusy, setLogoBusy] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [testing, setTesting] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (loading || initialized.current) return;
    initialized.current = true;
    setForm({
      business_name: settings.business_name ?? '',
      business_description: settings.business_description ?? '',
      contact_email: settings.contact_email ?? '',
      phone: settings.phone ?? '',
      address: settings.address ?? '',
      about_content: settings.about_content ?? '',
      footer_text: settings.footer_text ?? '',
    });
    setSocialLinks(settings.social_links ?? {});
    setLogoPath(settings.logo_path);
  }, [loading, settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.business_name.trim()) {
      push('error', 'Business name is required.');
      return;
    }
    if (form.contact_email.trim() && !EMAIL_RE.test(form.contact_email.trim())) {
      push('error', 'Please enter a valid notification email address.');
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase
        .from('site_settings')
        .update({
          business_name: form.business_name.trim(),
          business_description: form.business_description.trim() || null,
          contact_email: form.contact_email.trim() || null,
          phone: form.phone.trim() || null,
          address: form.address.trim() || null,
          about_content: form.about_content.trim() || null,
          footer_text: form.footer_text.trim() || null,
          social_links: socialLinks,
          logo_path: logoPath,
        })
        .eq('id', 1);
      if (error) {
        push('error', 'Could not save the settings. Please try again.');
        return;
      }
      push('success', 'Settings saved. The website updates immediately.');
      await refresh();
    } finally {
      setSaving(false);
    }
  };

  const uploadLogo = async (file: File) => {
    setLogoBusy(true);
    try {
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type.toLowerCase())) {
        push('error', 'Logo must be a JPEG, PNG, WebP or AVIF image.');
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        push('error', 'Logo must be 2 MB or smaller.');
        return;
      }
      const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
      const path = `site/logo-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
      const { error } = await supabase.storage.from('product-images').upload(path, file, {
        contentType: file.type,
      });
      if (error) {
        push('error', 'Could not upload the logo. Please try again.');
        return;
      }
      if (logoPath && logoPath !== path) {
        await supabase.storage.from('product-images').remove([logoPath]);
      }
      setLogoPath(path);
      push('success', 'Logo uploaded. Save to apply it site-wide.');
    } finally {
      setLogoBusy(false);
    }
  };

  const sendTestEmail = async () => {
    const to = testEmail.trim() || form.contact_email.trim();
    if (!to || !EMAIL_RE.test(to)) {
      push('error', 'Enter a valid email address for the test.');
      return;
    }
    setTesting(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) {
        push('error', 'Your session expired. Please sign in again.');
        return;
      }
      const response = await fetch(`${SITE_URL.replace(/\/$/, '')}`.startsWith('http')
        ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-test-email`
        : `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-test-email`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to,
          subject: 'Email Configuration Test - Crochetting Your World',
          html: '<h2>It works!</h2><p>This test email confirms your enquiry notifications can reach this inbox.</p>',
        }),
      });
      const body = await response.json().catch(() => null);
      if (response.ok && body?.ok) {
        push('success', `Test email sent to ${to}. Check the inbox (and spam folder).`);
      } else {
        push('error', body?.error ?? 'The test email could not be sent.');
      }
    } catch {
      push('error', 'Network problem. Please try again.');
    } finally {
      setTesting(false);
    }
  };

  if (loading) return <Spinner />;

  const logoUrl = publicImageUrl(logoPath);

  return (
    <>
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
      <div className="mx-auto max-w-3xl">
        <div>
          <h1 className="font-serif text-2xl text-stone-900">Site Settings</h1>
          <p className="mt-1 text-sm text-stone-500">
            Business details shown across the website. Changes appear immediately after saving.
          </p>
        </div>

        <form onSubmit={handleSave} noValidate className="mt-6 space-y-8">
          <section className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="flex items-center gap-2 font-serif text-lg text-stone-900">
              <Building2 className="h-4.5 w-4.5 text-teal-800" aria-hidden />
              Business Identity
            </h2>
            <div className="mt-5 space-y-5">
              <Input
                id="settings-name"
                label="Business Name"
                required
                value={form.business_name}
                onChange={(e) => setForm({ ...form, business_name: e.target.value })}
              />
              <Textarea
                id="settings-desc"
                label="Website Description"
                rows={3}
                hint="A short summary shown in the footer and on the About page."
                value={form.business_description}
                onChange={(e) => setForm({ ...form, business_description: e.target.value })}
              />
              <div>
                <p className="mb-1.5 text-sm font-medium text-stone-700">Logo</p>
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
                    {logoBusy ? (
                      <Loader2 className="h-5 w-5 animate-spin text-teal-700" aria-hidden />
                    ) : logoUrl ? (
                      <img src={logoUrl} alt="Business logo" className="h-full w-full object-contain" />
                    ) : (
                      <Building2 className="h-6 w-6 text-stone-300" aria-hidden />
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-lg border border-stone-300 px-3.5 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50"
                    >
                      <UploadCloud className="h-4 w-4" aria-hidden />
                      Upload Logo
                    </button>
                    {logoPath && (
                      <button
                        type="button"
                        onClick={() => setLogoPath(null)}
                        className="rounded-lg px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) uploadLogo(e.target.files[0]);
                    e.target.value = '';
                  }}
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="flex items-center gap-2 font-serif text-lg text-stone-900">
              <Mail className="h-4.5 w-4.5 text-teal-800" aria-hidden />
              Contact &amp; Notifications
            </h2>
            <div className="mt-5 space-y-5">
              <Input
                id="settings-email"
                label="Owner Notification Email"
                type="email"
                hint="Enquiry emails are sent to this address. Also used on the Contact page."
                value={form.contact_email}
                onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
              />
              <div className="rounded-xl border border-teal-100 bg-teal-50/60 p-4">
                <p className="text-sm font-medium text-teal-900">Test email delivery</p>
                <p className="mt-1 text-xs text-teal-800">
                  Sends a test email to confirm enquiry notifications reach your inbox. Requires the
                  email provider key to be configured on the server.
                </p>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="email"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    placeholder={form.contact_email || 'you@yourdomain.com'}
                    aria-label="Test email recipient"
                    className="flex-1 rounded-lg border border-teal-200 bg-white px-3 py-2 text-sm focus:border-teal-700 focus:outline-none"
                  />
                  <Button type="button" variant="secondary" size="sm" loading={testing} onClick={sendTestEmail}>
                    <Send className="h-3.5 w-3.5" aria-hidden />
                    Send Test
                  </Button>
                </div>
              </div>
              <Input
                id="settings-phone"
                label="Phone Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              <Input
                id="settings-address"
                label="Address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="flex items-center gap-2 font-serif text-lg text-stone-900">
              <Phone className="h-4.5 w-4.5 text-teal-800" aria-hidden />
              Social Media
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {socialFields.map((field) => (
                <Input
                  key={field.key}
                  id={`social-${field.key}`}
                  label={field.label}
                  type="url"
                  placeholder={field.placeholder}
                  value={socialLinks[field.key] ?? ''}
                  onChange={(e) => setSocialLinks({ ...socialLinks, [field.key]: e.target.value })}
                />
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="flex items-center gap-2 font-serif text-lg text-stone-900">
              <MapPin className="h-4.5 w-4.5 text-teal-800" aria-hidden />
              About Page &amp; Footer
            </h2>
            <div className="mt-5 space-y-5">
              <Textarea
                id="settings-about"
                label="About Page Content"
                rows={6}
                hint="Separate paragraphs with a blank line."
                value={form.about_content}
                onChange={(e) => setForm({ ...form, about_content: e.target.value })}
              />
              <Input
                id="settings-footer"
                label="Footer Text"
                hint="Defaults to a copyright line if left blank."
                value={form.footer_text}
                onChange={(e) => setForm({ ...form, footer_text: e.target.value })}
              />
            </div>
          </section>

          <div className="sticky bottom-4 flex justify-end">
            <div className="flex gap-3 rounded-xl border border-stone-200 bg-white/95 p-3 shadow-lg backdrop-blur">
              <Button type="submit" loading={saving} size="lg">
                Save Settings
              </Button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
