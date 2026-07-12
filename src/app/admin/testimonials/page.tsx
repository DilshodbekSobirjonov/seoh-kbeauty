import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export default async function AdminTestimonials() {
  const testimonials = await prisma.testimonial.findMany({
    orderBy: { createdAt: 'desc' }
  });

  async function createTestimonial(formData: FormData) {
    'use server';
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
      <div className="flex flex-col gap-2 border-b border-neutral-900 pb-6">
        <h1 className="text-3xl font-serif text-white tracking-widest">Manage Testimonials</h1>
        <p className="text-xs font-mono text-neutral-500 uppercase tracking-widest">Customer Social Proof</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Add Testimonial Form */}
        <div className="lg:col-span-1">
          <div className="bg-[#0a0a0a] p-8 border border-neutral-800 rounded-2xl shadow-xl sticky top-8">
            <h2 className="text-sm font-mono uppercase tracking-widest text-[#cca43b] border-b border-neutral-900 pb-4 mb-6">Add Testimonial</h2>
            <form action={createTestimonial} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">Customer Name</label>
                <input required name="name" type="text" placeholder="e.g. Sarah M." className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3.5 text-sm text-white placeholder-neutral-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all" />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">Photo / Video URL</label>
                <input required name="photoOrVideoUrl" type="url" placeholder="https://..." className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3.5 text-sm text-white placeholder-neutral-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all font-mono" />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">Quote</label>
                <textarea required name="quote" placeholder="What did they say?" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3.5 text-sm text-white placeholder-neutral-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all h-24 resize-none"></textarea>
              </div>
              <button type="submit" className="w-full bg-white text-black py-4 rounded-xl uppercase tracking-widest text-[10px] font-mono font-bold hover:bg-neutral-200 active:scale-95 transition-all mt-4">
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
                    <td className="p-5 text-neutral-400 italic text-sm leading-relaxed">"{t.quote}"</td>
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
