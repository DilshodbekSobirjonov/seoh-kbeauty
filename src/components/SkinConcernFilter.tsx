'use client';

import { useTranslations } from 'next-intl';
import { Sparkles, Shield, Droplets, Smile, Zap, FlameKindling, CheckCircle } from 'lucide-react';

interface SkinConcernFilterProps {
  selectedConcern: string;
  onSelectConcern: (concern: string) => void;
}

export default function SkinConcernFilter({ selectedConcern, onSelectConcern }: SkinConcernFilterProps) {
  const t = useTranslations('Index');

  const concerns = [
    { id: 'all', label: t('concernAll'), icon: Sparkles, color: 'from-amber-600 to-yellow-500' },
    { id: 'acne', label: t('concernAcne'), icon: Shield, color: 'from-red-600 to-orange-500' },
    { id: 'pigmentation', label: t('concernPigmentation'), icon: Zap, color: 'from-yellow-500 to-amber-500' },
    { id: 'dryness', label: t('concernDryness'), icon: Droplets, color: 'from-blue-600 to-teal-500' },
    { id: 'aging', label: t('concernAging'), icon: Smile, color: 'from-purple-600 to-pink-500' },
    { id: 'sensitivity', label: t('concernSensitivity'), icon: FlameKindling, color: 'from-emerald-600 to-teal-500' },
    { id: 'sebum', label: t('concernSebum'), icon: CheckCircle, color: 'from-indigo-600 to-blue-500' },
  ];

  return (
    <div className="w-full">
      <div className="flex flex-col items-center justify-center text-center max-w-3xl mx-auto mb-10">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
          {t('skinConcernTitle')}
        </h2>
        <div className="w-16 h-0.5 bg-[#C9A84C] my-5" />
        <p className="text-sm sm:text-base text-[#9A9590] leading-relaxed max-w-xl font-light">
          {t('skinConcernSub')}
        </p>
      </div>

      {/* Concerns Grid - Stacks vertically on mobile, wraps horizontally on desktop */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center items-center gap-3.5 max-w-5xl mx-auto px-4">
        {concerns.map((c) => {
          const Icon = c.icon;
          const isSelected = selectedConcern === c.id;
          
          return (
            <button
              key={c.id}
              onClick={() => onSelectConcern(c.id)}
              className={`group flex items-center gap-3 px-6 py-3 w-full max-w-[300px] sm:w-auto rounded-full border text-xs font-mono font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer justify-center sm:justify-start ${
                isSelected
                  ? 'bg-[#C9A84C] text-[#080808] border-[#C9A84C] shadow-[0_4px_15px_rgba(201,168,76,0.18)] scale-[1.02] sm:scale-105'
                  : 'bg-[#0E0E0E]/80 backdrop-blur-sm hover:bg-[#161616] text-[#F2EDE4] border-[#1E1E1E] hover:border-[rgba(201,168,76,0.45)]'
              }`}
            >
              <Icon className={`h-4 w-4 flex-shrink-0 transition-transform group-hover:scale-110 ${isSelected ? 'text-[#080808]' : 'text-[#C9A84C]'}`} />
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
