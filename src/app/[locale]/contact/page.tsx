import ContactForm from './ContactForm';
import { Mail, MapPin, Phone } from 'lucide-react';

export default function ContactPage() {
  return (
    <div className="bg-[#FAF7F2] min-h-[85vh]">
      <div className="container-seoh py-16 sm:py-24">
        
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-8 items-start">
          
          {/* Contact Info (Left) */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <span className="section-label text-[#E3356F]">NOUS CONTACTER</span>
              <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#080808] mt-3">Parlons-en.</h1>
              <p className="text-[#5A5550] mt-4 font-medium">
                Vous avez une question sur nos produits ou votre commande ? Remplissez le formulaire et notre équipe vous répondra rapidement.
              </p>
            </div>

            <div className="space-y-6 pt-6 border-t border-[#E5E0D8]">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center flex-shrink-0 shadow-sm border border-[#F0EAE1]">
                  <Phone className="w-4 h-4 text-[#C9A84C]" />
                </div>
                <div>
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#080808]">Téléphone</h4>
                  <p className="text-[#5A5550] mt-1">+212 6 00 00 00 00</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center flex-shrink-0 shadow-sm border border-[#F0EAE1]">
                  <Mail className="w-4 h-4 text-[#C9A84C]" />
                </div>
                <div>
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#080808]">Email</h4>
                  <p className="text-[#5A5550] mt-1">contact@seoh-kbeauty.com</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center flex-shrink-0 shadow-sm border border-[#F0EAE1]">
                  <MapPin className="w-4 h-4 text-[#C9A84C]" />
                </div>
                <div>
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#080808]">Boutique</h4>
                  <p className="text-[#5A5550] mt-1">Casablanca, Maroc</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form (Right) */}
          <div className="lg:col-span-3 bg-white p-6 sm:p-10 rounded-[24px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-[#F0EAE1]">
            <ContactForm />
          </div>

        </div>
      </div>
    </div>
  );
}
