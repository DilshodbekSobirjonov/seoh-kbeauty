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
      <div className="bg-[#FAF7F2] p-8 rounded-2xl border border-[rgba(201,168,76,0.3)] text-center animate-fade-in-up">
        <h3 className="text-2xl font-serif font-bold text-[#E3356F] mb-4">Message Envoyé !</h3>
        <p className="text-[#5A5550]">
          Merci de nous avoir contactés. Nous reviendrons vers vous très prochainement.
        </p>
        <button 
          onClick={() => setSuccess(false)}
          className="mt-6 text-[#C9A84C] font-mono text-sm underline underline-offset-4"
        >
          Envoyer un autre message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-fade-in-up">
      {error && (
        <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label htmlFor="firstName" className="block text-xs font-mono text-[#5A5550] uppercase tracking-wider">Prénom *</label>
          <input 
            type="text" 
            id="firstName" 
            name="firstName" 
            required 
            className="w-full bg-white border border-[#E5E0D8] rounded-xl px-4 py-3 text-[#080808] focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C] outline-none transition-all"
            placeholder="Votre prénom"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="lastName" className="block text-xs font-mono text-[#5A5550] uppercase tracking-wider">Nom *</label>
          <input 
            type="text" 
            id="lastName" 
            name="lastName" 
            required 
            className="w-full bg-white border border-[#E5E0D8] rounded-xl px-4 py-3 text-[#080808] focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C] outline-none transition-all"
            placeholder="Votre nom"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label htmlFor="phone" className="block text-xs font-mono text-[#5A5550] uppercase tracking-wider">Téléphone *</label>
          <input 
            type="tel" 
            id="phone" 
            name="phone" 
            required 
            className="w-full bg-white border border-[#E5E0D8] rounded-xl px-4 py-3 text-[#080808] focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C] outline-none transition-all"
            placeholder="Ex: 06 12 34 56 78"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-xs font-mono text-[#5A5550] uppercase tracking-wider">Email (Optionnel)</label>
          <input 
            type="email" 
            id="email" 
            name="email" 
            className="w-full bg-white border border-[#E5E0D8] rounded-xl px-4 py-3 text-[#080808] focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C] outline-none transition-all"
            placeholder="Votre adresse email"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="message" className="block text-xs font-mono text-[#5A5550] uppercase tracking-wider">Message *</label>
        <textarea 
          id="message" 
          name="message" 
          required 
          rows={5}
          className="w-full bg-white border border-[#E5E0D8] rounded-xl px-4 py-3 text-[#080808] focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C] outline-none transition-all resize-none"
          placeholder="Comment pouvons-nous vous aider ?"
        />
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full bg-[#080808] hover:bg-[#1A1A1A] text-white font-mono text-xs font-bold tracking-[0.15em] uppercase py-4 rounded-xl transition-all disabled:opacity-70"
      >
        {isSubmitting ? 'Envoi en cours...' : 'Envoyer le message'}
      </button>
    </form>
  );
}
