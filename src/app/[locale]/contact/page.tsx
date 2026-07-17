import ContactForm from './ContactForm';

export default function ContactPage() {
  return (
    <div className="bg-white min-h-[75vh]">
      <div className="container-seoh py-16 sm:py-24 max-w-3xl mx-auto">
        
        <div className="text-center mb-12">
          <h1 className="font-serif text-3xl sm:text-4xl text-[#080808] font-normal tracking-tight">Contact</h1>
        </div>

        <div className="px-4">
          <ContactForm />
        </div>

      </div>
    </div>
  );
}
