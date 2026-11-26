import { useState } from 'react';
import { imageUrl } from '../lib/shop';

const WIDTHS = [160, 400, 640, 960];

export default function ProductImage({ src, alt = '', sizes, priority = false, crop = '', className = '' }) {
  const [settled, setSettled] = useState(null);
  const id = src + crop;
  // Une image prioritaire s'affiche dès qu'elle arrive, sans fondu.
  const state = settled?.id === id ? settled.state : priority ? 'ready' : 'loading';
  return (
    <div className={`media ${className}`} data-state={state}>
      <img
        key={id}
        src={imageUrl(src, 640, crop)}
        srcSet={WIDTHS.map((w) => `${imageUrl(src, w, crop)} ${w}w`).join(', ')}
        sizes={sizes}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        // Une image déjà en cache peut être chargée avant l'attachement de onLoad.
        ref={(img) => {
          if (img?.complete && img.naturalWidth && state === 'loading') setSettled({ id, state: 'ready' });
        }}
        onLoad={() => setSettled({ id, state: 'ready' })}
        onError={() => setSettled({ id, state: 'error' })}
      />
    </div>
  );
}
