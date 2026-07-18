'use client';

import { useState } from 'react';

export default function ProductGallery({
  images,
  productName,
  noImageLabel,
  viewImageLabel,
}: {
  images: string[];
  productName: string;
  noImageLabel: string;
  viewImageLabel: string;
}) {
  const [selectedImage, setSelectedImage] = useState(0);
  const activeImage = images[selectedImage] ?? images[0];

  return (
    <div className="w-full space-y-3 md:w-1/2">
      <div className="aspect-square overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl">
        {activeImage ? (
          <img
            src={activeImage}
            alt={productName}
            className="h-full w-full object-cover transition-transform duration-700 hover:scale-105 motion-reduce:transform-none"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-mono text-lg text-zinc-600">{noImageLabel}</div>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3" aria-label={viewImageLabel}>
          {images.slice(0, 5).map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setSelectedImage(index)}
              aria-label={`${viewImageLabel} ${index + 1}`}
              aria-pressed={selectedImage === index}
              className={`aspect-square overflow-hidden rounded-lg border bg-zinc-900 transition-colors ${selectedImage === index ? 'border-[#cca43b] ring-1 ring-[#cca43b]' : 'border-zinc-800 hover:border-zinc-600'}`}
            >
              <img src={image} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
