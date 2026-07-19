'use client';

import { useRef, useState } from 'react';
import { submitContactMessage } from '@/app/actions/contact';
import { useTranslations } from 'next-intl';

export default function ContactForm() {
  const t = useTranslations('Index');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submissionKeyRef = useRef(crypto.randomUUID());
  const submittingRef = useRef(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    const form = e.currentTarget;
    setIsSubmitting(true);
    setError(null);
    try {
      const formData = new FormData(form);
      formData.set('submissionKey', submissionKeyRef.current);
      const result = await submitContactMessage(formData);

      if (result.success) {
        setSuccess(true);
        form.reset();
        submissionKeyRef.current = crypto.randomUUID();
      } else {
        const errors = {
          REQUIRED: t('contactRequired'),
          RATE_LIMIT: t('contactRateLimit'),
          INVALID_EMAIL: t('contactInvalidEmail'),
          INVALID_PHONE: t('contactInvalidPhone'),
          INTERNAL: t('contactError'),
        } as const;
        setError(errors[result.errorCode] || t('contactError'));
      }
    } catch {
      setError(t('contactError'));
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl font-serif text-[#080808] mb-4">{t('contactSuccessTitle')}</h3>
        <p className="text-[#5A5550]">
          {t('contactSuccessText')}
        </p>
        <button 
          onClick={() => setSuccess(false)}
          className="mt-6 text-[#080808] font-sans text-sm underline underline-offset-4"
        >
          {t('contactAgain')}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div role="alert" className="p-4 bg-red-50 text-red-600 rounded-none text-sm border border-red-100">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label htmlFor="firstName" className="sr-only">{t('contactFirstName')}</label>
          <input 
            type="text" 
            id="firstName" 
            name="firstName" 
            required 
            minLength={2}
            maxLength={80}
            autoComplete="given-name"
            className="w-full bg-transparent border border-[#000000] px-4 py-3 text-[#080808] focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C] outline-none transition-all rounded-none placeholder:text-[#5A5550]"
            placeholder={t('contactFirstName')}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="lastName" className="sr-only">{t('contactLastName')}</label>
          <input 
            type="text" 
            id="lastName" 
            name="lastName" 
            required 
            minLength={2}
            maxLength={80}
            autoComplete="family-name"
            className="w-full bg-transparent border border-[#000000] px-4 py-3 text-[#080808] focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C] outline-none transition-all rounded-none placeholder:text-[#5A5550]"
            placeholder={t('contactLastName')}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label htmlFor="email" className="sr-only">{t('contactEmail')}</label>
          <input 
            type="email" 
            id="email" 
            name="email" 
            maxLength={254}
            autoComplete="email"
            className="w-full bg-transparent border border-[#000000] px-4 py-3 text-[#080808] focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C] outline-none transition-all rounded-none placeholder:text-[#5A5550]"
            placeholder={t('contactEmail')}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="phone" className="sr-only">{t('contactPhone')}</label>
          <input 
            type="tel" 
            id="phone" 
            name="phone" 
            required 
            minLength={9}
            maxLength={30}
            autoComplete="tel"
            className="w-full bg-transparent border border-[#000000] px-4 py-3 text-[#080808] focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C] outline-none transition-all rounded-none placeholder:text-[#5A5550]"
            placeholder={t('contactPhone')}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="message" className="sr-only">{t('contactMessage')}</label>
        <textarea 
          id="message" 
          name="message" 
          required 
          minLength={2}
          maxLength={3000}
          rows={5}
          className="w-full bg-transparent border border-[#000000] px-4 py-3 text-[#080808] focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C] outline-none transition-all rounded-none resize-none placeholder:text-[#5A5550]"
          placeholder={t('contactMessage')}
        />
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting}
        className="bg-[#080808] hover:bg-[#1A1A1A] text-white font-sans text-sm font-medium py-3 px-8 rounded-none transition-all disabled:opacity-70 mt-2"
      >
        {isSubmitting ? t('contactSending') : t('contactSend')}
      </button>
    </form>
  );
}
