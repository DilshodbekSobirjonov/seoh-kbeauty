'use client';

import { useRef, useState } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { updateFAQ } from '../actions';
import { FAQ } from '@prisma/client';

export default function EditFAQForm({ faq }: { faq: FAQ }) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setError(null);
    setIsPending(true);
    const formData = new FormData(e.currentTarget);
    try {
      const result = await updateFAQ(formData);
      if (result.success) {
        router.push('/admin/faqs');
        router.refresh();
      } else {
        setError(result.error);
        submittingRef.current = false;
        setIsPending(false);
      }
    } catch (err) {
      console.error(err);
      setError('Unable to update the FAQ. Please try again.');
      submittingRef.current = false;
      setIsPending(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/faqs" className="text-zinc-400 hover:text-zinc-100 p-2 rounded-md hover:bg-zinc-900 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">Edit FAQ</h1>
          <p className="text-xs text-zinc-500 font-sans">Update this frequently asked question.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-zinc-950 border border-zinc-900 rounded-lg p-6 space-y-6 shadow-sm">
        {error && <p role="alert" className="rounded-lg border border-red-900/50 bg-red-950/30 p-3 text-xs text-red-400">{error}</p>}
        <input type="hidden" name="id" value={faq.id} />
        
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-zinc-200 border-b border-zinc-900 pb-2">French Translation</h2>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Question (Fr)</label>
            <input
              required
              name="questionFr"
              type="text"
              defaultValue={faq.questionFr}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Answer (Fr)</label>
            <textarea
              required
              name="answerFr"
              defaultValue={faq.answerFr}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors h-24 resize-none"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-zinc-200 border-b border-zinc-900 pb-2">English Translation</h2>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Question (En)</label>
            <input required name="questionEn" type="text" defaultValue={faq.questionEn} className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 focus:outline-none focus:border-zinc-700" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Answer (En)</label>
            <textarea required name="answerEn" defaultValue={faq.answerEn} className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 focus:outline-none focus:border-zinc-700 h-24 resize-none" />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-zinc-200 border-b border-zinc-900 pb-2">Arabic Translation</h2>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Question (Ar)</label>
            <input
              required
              name="questionAr"
              type="text"
              dir="rtl"
              defaultValue={faq.questionAr}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Answer (Ar)</label>
            <textarea
              required
              name="answerAr"
              dir="rtl"
              defaultValue={faq.answerAr}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors h-24 resize-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Order</label>
            <input
              name="order"
              type="number"
              defaultValue={faq.order}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors"
            />
          </div>
          <div className="space-y-1.5 flex flex-col justify-center pt-5">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                name="isActive"
                type="checkbox"
                defaultChecked={faq.isActive}
                className="w-4 h-4 rounded border-zinc-800 bg-zinc-900 text-[#cca43b] focus:ring-[#cca43b] focus:ring-offset-zinc-950"
              />
              <span className="text-sm font-medium text-zinc-300">Active</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-zinc-900">
          <Link
            href="/admin/faqs"
            className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-100 rounded-md hover:bg-zinc-900 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium text-xs px-5 py-2 rounded-md transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {isPending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
