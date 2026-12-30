import { useState } from 'react';
import TEXTS from '@shared/i18n';
import type { TProductImage } from '../types/TProduct';
import { GalleryRoot, MainImage, Thumbnail, Thumbnails } from './styles/ProductGallery.styled';

export interface ProductGalleryProps {
  images: TProductImage[];
}

export default function ProductGallery({ images }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = images[selectedIndex];

  return (
    <GalleryRoot aria-label={TEXTS.product.gallery}>
      <MainImage>
        {selected
          ? <img src={selected.url} alt={selected.alt} width={480} height={480} />
          : TEXTS.product.noImage}
      </MainImage>
      {images.length > 1 && (
        <Thumbnails>
          {images.map((image, index) => (
            <Thumbnail
              key={image.url}
              type="button"
              aria-label={TEXTS.product.showImage(index + 1)}
              aria-pressed={index === selectedIndex}
              onClick={() => setSelectedIndex(index)}
            >
              <img src={image.url} alt="" />
            </Thumbnail>
          ))}
        </Thumbnails>
      )}
    </GalleryRoot>
  );
}
