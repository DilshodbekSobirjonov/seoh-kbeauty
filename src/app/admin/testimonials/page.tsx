import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';
export default async function AdminTestimonials() {
  const testimonials = await prisma.testimonial.findMany({
    orderBy: { createdAt: 'desc' }
  });

  async function createTestimonial(formData: FormData) {
    'use server';
    await requireAuth();
    const name = formData.get('name') as string;
    const quote = formData.get('quote') as string;
    const photoOrVideoUrl = formData.get('photoOrVideoUrl') as string;

    await prisma.testimonial.create({
      data: { name, quote, photoOrVideoUrl }
    });
    revalidatePath('/admin/testimonials');
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col gap-1 border-b border-neutral-900 pb-6">
        <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">Testimonials</h1>
        <p className="text-xs text-zinc-500">Manage client social proof</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Add Testimonial Form */}
        <div className="lg:col-span-1">
          <div className="bg-zinc-950 p-6 border border-zinc-900 rounded-lg shadow-sm sticky top-8 space-y-6">
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">Add Testimonial</h2>
              <p className="text-xs text-zinc-500 mt-1">Feature a new customer review.</p>
            </div>
            <form action={createTestimonial} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-400">Customer Name</label>
                <input required name="name" type="text" placeholder="e.g. Sarah M." className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-400">Photo / Video URL</label>
                <input required name="photoOrVideoUrl" type="url" placeholder="https://..." className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors font-mono" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-400">Quote</label>
                <textarea required name="quote" placeholder="What did they say?" className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors h-24 resize-none"></textarea>
              </div>
              <button type="submit" className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 py-2.5 rounded-md text-xs font-medium transition-colors">
                Add Testimonial
              </button>
            </form>
          </div>
        </div>

        {/* Testimonials List */}
        <div className="lg:col-span-2">
          <div className="bg-[#0a0a0a] border border-neutral-800 rounded-2xl shadow-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-900 bg-neutral-950 text-[10px] font-mono uppercase tracking-widest text-neutral-500">
                  <th className="p-5 font-semibold">Customer</th>
                  <th className="p-5 font-semibold">Quote</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-900">
                {testimonials.map(t => (
                  <tr key={t.id} className="hover:bg-neutral-900/50 transition-colors text-sm group">
                    <td className="p-5 font-medium text-neutral-200 whitespace-nowrap">{t.name}</td>
                    <td className="p-5 text-neutral-400 italic text-sm leading-relaxed">&quot;{t.quote}&quot;</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {testimonials.length === 0 && (
              <p className="p-10 text-center text-neutral-600 font-mono text-xs uppercase tracking-widest">No testimonials found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
