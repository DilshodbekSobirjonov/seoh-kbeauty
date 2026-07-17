'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FAQ { id: string; questionFr: string; answerFr: string; questionAr: string; answerAr: string; order: number; isActive: boolean; }

export default function FAQClient({ faqs, locale }: { faqs: FAQ[], locale: string }) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="space-y-3">
      {faqs.map((faq, i) => (
        <div key={i} className="rounded-xl border transition-all duration-200" style={{ background: openFaq === i ? 'var(--black-raised)' : 'var(--black-surface)', borderColor: openFaq === i ? 'rgba(201,168,76,0.3)' : 'var(--black-border)' }}>
          <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left">
            <div className="flex items-start gap-3">
              <span className="text-[#C9A84C] font-mono text-xs font-bold mt-0.5 flex-shrink-0">Q.</span>
              <span className="font-serif text-sm sm:text-base font-semibold text-[#F2EDE4]">{locale === 'ar' ? faq.questionAr : faq.questionFr}</span>
            </div>
            <ChevronDown className={`h-4 w-4 text-[#C9A84C] flex-shrink-0 transition-transform duration-200 ${openFaq === i ? 'rotate-180' : ''}`} />
          </button>
          {openFaq === i && (
            <div className="px-5 pb-5 pl-11 animate-fade-in-up">
              <div className="border-l-2 border-[rgba(201,168,76,0.35)] pl-4">
                <p className="text-sm text-[#9A9590] font-serif leading-relaxed">{locale === 'ar' ? faq.answerAr : faq.answerFr}</p>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
