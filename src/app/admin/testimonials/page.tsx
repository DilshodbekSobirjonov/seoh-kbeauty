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
    <div>
      <h1 className="text-3xl font-serif text-brand-black mb-8 border-b border-brand-black/10 pb-4">Manage Testimonials</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <div className="bg-white p-6 border border-brand-black/5 shadow-sm">
            <h2 className="text-xl font-serif text-brand-black mb-4">Add Testimonial</h2>
            <form action={createTestimonial} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-widest text-brand-black mb-1">Customer Name</label>
                <input required name="name" type="text" className="w-full border border-brand-black/20 p-2 text-sm focus:outline-none focus:border-gold" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest text-brand-black mb-1">Photo / Video URL</label>
                <input required name="photoOrVideoUrl" type="url" className="w-full border border-brand-black/20 p-2 text-sm focus:outline-none focus:border-gold" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest text-brand-black mb-1">Quote</label>
                <textarea required name="quote" className="w-full border border-brand-black/20 p-2 text-sm focus:outline-none focus:border-gold h-20"></textarea>
              </div>
              <button type="submit" className="w-full bg-brand-black text-cream py-3 uppercase tracking-widest text-sm font-semibold hover:bg-gold transition-colors">
                Add Testimonial
              </button>
            </form>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="bg-white border border-brand-black/5 shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-brand-black/10 bg-brand-black/5 text-xs uppercase tracking-widest text-brand-black/70">
                  <th className="p-4">Customer</th>
                  <th className="p-4">Quote</th>
                </tr>
              </thead>
              <tbody>
                {testimonials.map(t => (
                  <tr key={t.id} className="border-b border-brand-black/5 hover:bg-cream/30 text-sm">
                    <td className="p-4 font-medium text-brand-black">{t.name}</td>
                    <td className="p-4 text-brand-black/70 italic">"{t.quote}"</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
