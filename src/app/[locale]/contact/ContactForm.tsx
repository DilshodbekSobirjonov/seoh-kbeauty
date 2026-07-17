'use client';

import { useState } from 'react';
import { submitContactMessage } from '@/app/actions/contact';

export default function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const result = await submitContactMessage(formData);

    if (result.success) {
      setSuccess(true);
      (e.target as HTMLFormElement).reset();
    } else {
      setError(result.error || 'Une erreur est survenue.');
    }
    setIsSubmitting(false);
  };

  if (success) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl font-serif text-[#080808] mb-4">Message Envoyé</h3>
        <p className="text-[#5A5550]">
          Merci de nous avoir contactés. Nous reviendrons vers vous très prochainement.
        </p>
        <button 
          onClick={() => setSuccess(false)}
          className="mt-6 text-[#080808] font-sans text-sm underline underline-offset-4"
        >
          Envoyer un autre message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 text-red-600 rounded-none text-sm border border-red-100">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-2">
          <input 
            type="text" 
            id="firstName" 
            name="firstName" 
            required 
            className="w-full bg-transparent border border-[#000000] px-4 py-3 text-[#080808] focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C] outline-none transition-all rounded-none placeholder:text-[#5A5550]"
            placeholder="Nom"
          />
        </div>
        <div className="space-y-2">
          <input 
            type="text" 
            id="lastName" 
            name="lastName" 
            required 
            className="w-full bg-transparent border border-[#000000] px-4 py-3 text-[#080808] focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C] outline-none transition-all rounded-none placeholder:text-[#5A5550]"
            placeholder="Prénom"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-2">
          <input 
            type="email" 
            id="email" 
            name="email" 
            className="w-full bg-transparent border border-[#000000] px-4 py-3 text-[#080808] focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C] outline-none transition-all rounded-none placeholder:text-[#5A5550]"
            placeholder="E-mail"
          />
        </div>
        <div className="space-y-2">
          <input 
            type="tel" 
            id="phone" 
            name="phone" 
            required 
            className="w-full bg-transparent border border-[#000000] px-4 py-3 text-[#080808] focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C] outline-none transition-all rounded-none placeholder:text-[#5A5550]"
            placeholder="Numéro de téléphone"
          />
        </div>
      </div>

      <div className="space-y-2">
        <textarea 
          id="message" 
          name="message" 
          required 
          rows={5}
          className="w-full bg-transparent border border-[#000000] px-4 py-3 text-[#080808] focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C] outline-none transition-all rounded-none resize-none placeholder:text-[#5A5550]"
          placeholder="Commentaire"
        />
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting}
        className="bg-[#080808] hover:bg-[#1A1A1A] text-white font-sans text-sm font-medium py-3 px-8 rounded-none transition-all disabled:opacity-70 mt-2"
      >
        {isSubmitting ? 'ENVOI EN COURS...' : 'ENVOYER'}
      </button>
    </form>
  );
}
