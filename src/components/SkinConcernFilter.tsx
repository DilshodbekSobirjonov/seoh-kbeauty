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
      <div className="flex flex-col items-center justify-center text-center max-w-3xl mx-auto mb-12">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
          {t('skinConcernTitle')}
        </h2>
        <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#cca43b] to-transparent my-5" />
        <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-xl">
          {t('skinConcernSub')}
        </p>
      </div>

      {/* Concerns Grid */}
      <div className="flex flex-wrap justify-center gap-3 max-w-5xl mx-auto px-4">
        {concerns.map((c) => {
          const Icon = c.icon;
          const isSelected = selectedConcern === c.id;
          
          return (
            <button
              key={c.id}
              onClick={() => onSelectConcern(c.id)}
              className={`group flex items-center space-x-2.5 px-6 py-3.5 rounded-full border text-sm sm:text-base font-serif tracking-wide transition-all duration-300 cursor-pointer ${
                isSelected
                  ? 'bg-gradient-to-r from-[#cca43b] to-[#e5c56c] text-black border-[#cca43b] font-extrabold scale-105 shadow-lg shadow-[#cca43b]/15'
                  : 'bg-neutral-950/90 hover:bg-[#cca43b]/10 text-gray-200 border-neutral-800 hover:border-[#cca43b] font-semibold'
              }`}
            >
              <div className={`p-1.5 rounded-full ${isSelected ? 'bg-black/10' : 'bg-[#cca43b]/10'} group-hover:scale-110 transition-transform`}>
                <Icon className={`h-4 w-4 ${isSelected ? 'text-black' : 'text-[#cca43b]'}`} />
              </div>
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
