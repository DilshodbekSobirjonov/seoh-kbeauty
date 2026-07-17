'use client';

import { Star } from 'lucide-react';
import { useState } from 'react';

interface Testimonial {
  id: string;
  name: string;
  photoOrVideoUrl: string;
  quote: string;
}

export default function ReviewCard({ testimonial }: { testimonial: Testimonial }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = testimonial.quote.length > 120;
  
  return (
    <div className="bg-[#FAF7F2] rounded-2xl p-4 flex flex-col h-full border border-[#F0EAE1] hover:shadow-lg transition-shadow duration-300">
      {/* Top Image Box */}
      <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-gray-100 mb-4">
        <img 
          src={testimonial.photoOrVideoUrl || 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80'} 
          alt={testimonial.name}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
      
      {/* Content */}
      <div className="flex flex-col flex-1">
        {/* Stars */}
        <div className="flex items-center justify-center gap-1 mb-2">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star key={s} className="w-3.5 h-3.5 text-[#E3356F] fill-current" />
          ))}
        </div>
        
        {/* Title / Name */}
        <h4 className="text-center font-medium text-[#E3356F] text-sm mb-3">
          {testimonial.name}
        </h4>
        
        {/* Text */}
        <div className="flex-1">
          <p className="text-[#333333] text-xs leading-relaxed font-serif text-center">
            {expanded || !isLong ? testimonial.quote : `${testimonial.quote.slice(0, 120)}...`}
          </p>
          {isLong && (
            <button 
              onClick={() => setExpanded(!expanded)} 
              className="text-[#E3356F] text-xs font-bold mt-2 block w-full text-left underline decoration-[#E3356F]/30 underline-offset-2"
            >
              {expanded ? 'Show less' : 'Show more'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
