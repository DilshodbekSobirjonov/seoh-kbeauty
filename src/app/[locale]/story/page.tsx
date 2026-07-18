import { Heart } from 'lucide-react';

export default function StoryPage() {
  return (
    <div className="bg-white min-h-[85vh]">
      {/* Hero */}
      <section className="relative h-[50vh] min-h-[360px] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1600&q=80"
          alt="SEOH K-Beauty Founders"
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end">
          <div className="container-seoh pb-12">
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white">Notre Histoire</h1>
            <p className="text-white/70 mt-3 max-w-lg">De Séoul à Casablanca, une passion commune pour la beauté.</p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="container-seoh py-16 sm:py-24 max-w-4xl mx-auto">
        <div className="space-y-12">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="space-y-5">
              <span className="text-[10px] font-mono font-bold text-[#C9A84C] uppercase tracking-[0.2em]">LE DÉBUT</span>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#080808] font-bold leading-tight">Un pont entre deux mondes</h2>
              <p className="text-[#5A5550] leading-relaxed">
                SEOH K-Beauty est née d&apos;une vision simple : rendre les meilleurs soins coréens accessibles au Maroc. 
                Fondée par Hajar Bououmi et Oussama Rifad, notre marque sélectionne avec soin chaque produit pour 
                garantir une qualité exceptionnelle et des résultats visibles.
              </p>
              <p className="text-[#5A5550] leading-relaxed">
                Chaque formule est testée, chaque ingrédient est vérifié, et chaque routine est pensée pour 
                s&apos;adapter aux besoins spécifiques de la peau marocaine tout en respectant les traditions 
                centenaires de la K-Beauty.
              </p>
            </div>
            <div className="aspect-[4/3] rounded-2xl overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80" 
                alt="K-Beauty Products" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <hr className="border-[#F0EAE1]" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1 aspect-[4/3] rounded-2xl overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=600&q=80" 
                alt="Korean Beauty Routine" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="order-1 md:order-2 space-y-5">
              <span className="text-[10px] font-mono font-bold text-[#C9A84C] uppercase tracking-[0.2em]">NOTRE MISSION</span>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#080808] font-bold leading-tight">L&apos;excellence accessible</h2>
              <p className="text-[#5A5550] leading-relaxed">
                Nous croyons que tout le monde mérite une peau radieuse. C&apos;est pourquoi nous travaillons 
                directement avec les laboratoires coréens les plus réputés pour offrir des produits 100% 
                authentiques à des prix justes.
              </p>
              <p className="text-[#5A5550] leading-relaxed">
                Notre engagement va au-delà du commerce : nous éduquons, nous conseillons, et nous 
                accompagnons chaque cliente dans sa routine beauté personnalisée.
              </p>
            </div>
          </div>

          <hr className="border-[#F0EAE1]" />

          {/* Founders */}
          <div className="text-center space-y-6">
            <span className="text-[10px] font-mono font-bold text-[#C9A84C] uppercase tracking-[0.2em]">LES FONDATEURS</span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#080808] font-bold">Derrière SEOH</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-xl mx-auto mt-8">
              {[
                { name: 'Bououmi Hajar', role: 'Co-fondatrice', desc: 'Passionnée de K-Beauty depuis 2018, Hajar a découvert les rituels coréens lors d\'un voyage à Séoul.' },
                { name: 'Rifad Oussama', role: 'Co-fondateur', desc: 'Expert en commerce et logistique, Oussama assure que chaque produit arrive frais et authentique.' },
              ].map(({ name, role, desc }) => (
                <div key={name} className="text-center space-y-3 p-6 border border-[#F0EAE1] rounded-2xl">
                  <div className="w-16 h-16 bg-[#FAF7F2] rounded-full mx-auto flex items-center justify-center">
                    <Heart className="w-6 h-6 text-[#C9A84C]" />
                  </div>
                  <h3 className="font-serif font-bold text-[#080808]">{name}</h3>
                  <p className="text-[10px] font-mono font-bold text-[#C9A84C] uppercase tracking-wider">{role}</p>
                  <p className="text-sm text-[#5A5550] leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
