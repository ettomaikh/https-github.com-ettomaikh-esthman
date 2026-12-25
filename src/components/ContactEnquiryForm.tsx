import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Send, AlertCircle, Mail } from 'lucide-react';
import type { ServiceItem } from '../types/site';

interface ContactEnquiryFormProps {
  services: ServiceItem[];
  preselectedService?: string;
  recipientEmail?: string;
}

interface FormState {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  service: string;
  message: string;
  companyWebsite: string; // honeypot
}

export function ContactEnquiryForm({
  services,
  preselectedService = '',
  recipientEmail = 'contact@esthman.ng',
}: ContactEnquiryFormProps) {
  const [form, setForm] = useState<FormState>({
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    service: preselectedService || services[0]?.title || 'General Enquiry',
    message: '',
    companyWebsite: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');
  const [successInfo, setSuccessInfo] = useState<{
    id: string;
    recipientEmail: string;
    emailDispatched: boolean;
    webhookForwarded: boolean;
    mailtoUrl: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedService) {
      setForm((prev) => ({ ...prev, service: preselectedService }));
    }
  }, [preselectedService]);

  const validateClient = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (form.fullName.trim().length < 2) {
      errors.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Please provide a valid email address.';
    }
    if (form.phone.trim() && !/^[+\d\s()\-]{7,25}$/.test(form.phone.trim())) {
      errors.phone = 'Please enter a valid telephone number.';
    }
    if (form.subject.trim().length < 3) {
      errors.subject = 'Please enter a brief subject.';
    }
    if (form.message.trim().length < 15) {
      errors.message = 'Please describe your project requirement (minimum 15 characters).';
    }
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner('');
    const errors = validateClient();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        id?: string;
        recipientEmail?: string;
        emailDispatched?: boolean;
        webhookForwarded?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setErrorBanner(data.error || 'Could not submit your enquiry. Please try again.');
        return;
      }

      const targetEmail = data.recipientEmail || recipientEmail;
      const mailSubject = `[Enquiry ${data.id || ''}] ${form.subject}`.trim();
      const mailBody = [
        `Name: ${form.fullName}`,
        `Email: ${form.email}`,
        `Phone: ${form.phone || 'Not provided'}`,
        `Service: ${form.service}`,
        '',
        form.message,
      ].join('\n');
      const mailtoUrl = `mailto:${encodeURIComponent(targetEmail)}?subject=${encodeURIComponent(
        mailSubject
      )}&body=${encodeURIComponent(mailBody)}`;

      setSuccessInfo({
        id: data.id || 'RECEIVED',
        recipientEmail: targetEmail,
        emailDispatched: Boolean(data.emailDispatched),
        webhookForwarded: Boolean(data.webhookForwarded),
        mailtoUrl,
      });
      setForm({
        fullName: '',
        email: '',
        phone: '',
        subject: '',
        service: services[0]?.title || 'General Enquiry',
        message: '',
        companyWebsite: '',
      });
    } catch {
      setErrorBanner(
        'A network error occurred while sending your enquiry. Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (successInfo) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-8 text-center space-y-4">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#0B4EA2]/10 text-[#0B4EA2] mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-[#0A192F]">
            Enquiry Received
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            Thank you for contacting Esthman Integrated Services. Your enquiry has been recorded
            with reference{' '}
            <span className="font-mono font-medium text-[#0A192F] tabular-nums">
              {successInfo.id}
            </span>
            .
          </p>
        </div>
        <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
          {successInfo.emailDispatched
            ? `An email copy has been sent directly to ${successInfo.recipientEmail}.`
            : `Your enquiry is logged on the server for the Admin Console. Click below to also send it immediately via your email app to ${successInfo.recipientEmail} (automatic server email activates once SMTP credentials are configured).`}
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          {!successInfo.emailDispatched ? (
            <a
              href={successInfo.mailtoUrl}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#0B4EA2] hover:bg-[#093E82] text-white text-sm font-medium transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Send to {successInfo.recipientEmail}</span>
            </a>
          ) : null}
          <button
            type="button"
            onClick={() => setSuccessInfo(null)}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-[#0A192F] transition-colors cursor-pointer"
          >
            Send Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="companyWebsite">Leave blank</label>
        <input
          id="companyWebsite"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.companyWebsite}
          onChange={(e) => setForm((prev) => ({ ...prev, companyWebsite: e.target.value }))}
        />
      </div>

      {errorBanner ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 rounded-md bg-red-50 border border-red-200 text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <span>{errorBanner}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label
            htmlFor="fullName"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            value={form.fullName}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, fullName: e.target.value }));
              if (fieldErrors.fullName) {
                setFieldErrors((prev) => ({ ...prev, fullName: '' }));
              }
            }}
            placeholder="Your full name"
            className={`w-full px-3.5 py-2.5 rounded-md border text-sm text-slate-900 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2] transition-colors ${
              fieldErrors.fullName ? 'border-red-400' : 'border-slate-300'
            }`}
          />
          {fieldErrors.fullName ? (
            <p className="mt-1.5 text-xs text-red-600">{fieldErrors.fullName}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Email Address <span className="text-red-600">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, email: e.target.value }));
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: '' }));
              }
            }}
            placeholder="you@organization.com"
            className={`w-full px-3.5 py-2.5 rounded-md border text-sm text-slate-900 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2] transition-colors ${
              fieldErrors.email ? 'border-red-400' : 'border-slate-300'
            }`}
          />
          {fieldErrors.email ? (
            <p className="mt-1.5 text-xs text-red-600">{fieldErrors.email}</p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label
            htmlFor="phone"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Phone Number
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, phone: e.target.value }));
              if (fieldErrors.phone) {
                setFieldErrors((prev) => ({ ...prev, phone: '' }));
              }
            }}
            placeholder="+234 ..."
            className={`w-full px-3.5 py-2.5 rounded-md border text-sm text-slate-900 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2] transition-colors ${
              fieldErrors.phone ? 'border-red-400' : 'border-slate-300'
            }`}
          />
          {fieldErrors.phone ? (
            <p className="mt-1.5 text-xs text-red-600">{fieldErrors.phone}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="service"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Service of Interest
          </label>
          <select
            id="service"
            name="service"
            value={form.service}
            onChange={(e) => setForm((prev) => ({ ...prev, service: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2] transition-colors"
          >
            {services.map((s) => (
              <option key={s.id} value={s.title}>
                {s.title}
              </option>
            ))}
            <option value="General Enquiry">General Enquiry</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="subject"
          className="block text-sm font-medium text-slate-800 mb-1.5"
        >
          Subject <span className="text-red-600">*</span>
        </label>
        <input
          id="subject"
          name="subject"
          type="text"
          required
          value={form.subject}
          onChange={(e) => {
            setForm((prev) => ({ ...prev, subject: e.target.value }));
            if (fieldErrors.subject) {
              setFieldErrors((prev) => ({ ...prev, subject: '' }));
            }
          }}
          placeholder="Brief project or enquiry title"
          className={`w-full px-3.5 py-2.5 rounded-md border text-sm text-slate-900 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2] transition-colors ${
            fieldErrors.subject ? 'border-red-400' : 'border-slate-300'
          }`}
        />
        {fieldErrors.subject ? (
          <p className="mt-1.5 text-xs text-red-600">{fieldErrors.subject}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="message"
          className="block text-sm font-medium text-slate-800 mb-1.5"
        >
          Project Description / Message <span className="text-red-600">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          value={form.message}
          onChange={(e) => {
            setForm((prev) => ({ ...prev, message: e.target.value }));
            if (fieldErrors.message) {
              setFieldErrors((prev) => ({ ...prev, message: '' }));
            }
          }}
          placeholder="Tell us about your site location, scope, timeline, or enquiry..."
          className={`w-full px-3.5 py-2.5 rounded-md border text-sm text-slate-900 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2] transition-colors resize-y ${
            fieldErrors.message ? 'border-red-400' : 'border-slate-300'
          }`}
        />
        {fieldErrors.message ? (
          <p className="mt-1.5 text-xs text-red-600">{fieldErrors.message}</p>
        ) : null}
      </div>

      <div className="pt-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <p className="text-xs text-slate-500">
          Submitted details are validated and transmitted securely to our enquiry endpoint.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#0B4EA2] hover:bg-[#093E82] disabled:opacity-60 text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Submit Enquiry</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
