'use client';

import { useRef } from 'react';
import { Check, SlidersHorizontal, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';

export type ShopFilterGroup = {
  key: string;
  label: string;
  options: Array<{
    label: string;
    href: string;
    active: boolean;
  }>;
};

function FilterGroups({ groups, idPrefix, close }: { groups: ShopFilterGroup[]; idPrefix: string; close?: () => void }) {
  return (
    <div className="space-y-7">
      {groups.map((group) => (
        <section key={group.key} aria-labelledby={`${idPrefix}-filter-${group.key}`} className="space-y-3">
          <h3 id={`${idPrefix}-filter-${group.key}`} className="text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.2em]">{group.label}</h3>
          <ul className={`space-y-1 ${group.key === 'brands' ? 'max-h-48 overflow-y-auto scrollbar-thin pr-2' : ''}`}>
            {group.options.map((option) => (
              <li key={`${group.key}-${option.label}`}>
                <Link
                  href={option.href}
                  onClick={close}
                  aria-current={option.active ? 'true' : undefined}
                  className={`flex min-h-11 items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-mono uppercase tracking-wider transition-all duration-200 ${
                    option.active
                      ? 'border-[rgba(201,168,76,0.4)] bg-[rgba(201,168,76,0.1)] font-bold text-[#E8C96A]'
                      : 'border-transparent text-[#9A9590] hover:border-[#252525] hover:bg-[#161616] hover:text-[#F2EDE4]'
                  }`}
                >
                  <span>{option.label}</span>
                  {option.active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default function ShopFilters({ groups, activeCount, productCount }: { groups: ShopFilterGroup[]; activeCount: number; productCount: number }) {
  const t = useTranslations('Index');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-haspopup="dialog"
        aria-controls="mobile-shop-filters"
        className="flex min-h-12 w-full items-center justify-between rounded-xl border border-[#252525] bg-[#101010] px-4 text-sm font-semibold text-[#F2EDE4] transition hover:border-[rgba(201,168,76,0.45)] md:hidden"
      >
        <span className="flex items-center gap-2"><SlidersHorizontal className="h-4 w-4 text-[#C9A84C]" />{t('filters')}</span>
        <span className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-[#77716B]">
          {activeCount > 0 && <span className="rounded-full bg-[#C9A84C] px-2 py-0.5 font-bold text-black">{activeCount}</span>}
          {t('openFilters')}
        </span>
      </button>

      <aside className="hidden w-60 shrink-0 md:block" aria-label={t('filters')}>
        <div className="sticky top-28 max-h-[calc(100vh-8rem)] space-y-7 overflow-y-auto pr-2 scrollbar-thin">
          <div className="border-b border-[#1E1E1E] pb-4">
            <h2 className="text-lg font-serif font-bold tracking-tight text-[#F2EDE4]">{t('filters')}</h2>
            {activeCount > 0 && <Link href="/shop" className="mt-2 inline-block text-[10px] font-mono uppercase tracking-wider text-[#C9A84C] hover:text-[#E8C96A]">{t('clearFilters')}</Link>}
          </div>
          <FilterGroups groups={groups} idPrefix="desktop" />
        </div>
      </aside>

      <dialog
        ref={dialogRef}
        id="mobile-shop-filters"
        aria-labelledby="mobile-filter-title"
        onClick={(event) => { if (event.target === event.currentTarget) close(); }}
        className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[84dvh] w-full max-w-none animate-fade-in-up overflow-hidden rounded-t-3xl border border-b-0 border-[#2A2A2A] bg-[#0A0A0A] p-0 text-[#F2EDE4] shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm md:hidden"
      >
        <div className="flex max-h-[84dvh] flex-col">
          <div className="flex shrink-0 items-center justify-between border-b border-[#1E1E1E] px-5 py-4">
            <div>
              <h2 id="mobile-filter-title" className="font-serif text-lg font-bold">{t('filters')}</h2>
              <p className="mt-0.5 text-[10px] font-mono uppercase tracking-wider text-[#5A5550]">{productCount} {productCount === 1 ? t('productFound') : t('productsFound')}</p>
            </div>
            <button type="button" onClick={close} aria-label={t('closeFilters')} className="flex h-10 w-10 items-center justify-center rounded-full border border-[#252525] text-[#9A9590] transition hover:border-[#3A3A3A] hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 overscroll-contain scrollbar-thin">
            <FilterGroups groups={groups} idPrefix="mobile" close={close} />
          </div>

          <div className="grid shrink-0 grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-3 border-t border-[#1E1E1E] bg-[#0A0A0A] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
            <Link href="/shop" onClick={close} className="flex min-h-12 items-center justify-center rounded-xl border border-[#2A2A2A] text-xs font-bold uppercase tracking-wider text-[#9A9590] transition hover:text-white">{t('clearFilters')}</Link>
            <button type="button" onClick={close} className="min-h-12 rounded-xl bg-[#C9A84C] px-4 text-xs font-bold uppercase tracking-wider text-black transition hover:bg-[#E8C96A]">
              {t('showResults', { count: productCount })}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
