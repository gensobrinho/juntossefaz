import { useId, useRef, useState, type ChangeEvent } from 'react';
import { Badge, Button, Input } from '@shared/components';
import TEXTS from '@shared/i18n';
import { MutedText } from '../../../../shared/styles/layout';
import { resizeImage } from '../../../../shared/utils/resizeImage';
import type { TProductImage } from '../../types/TProduct';
import { FieldError, FileInput, ImageActions, ImageItem, ImageList } from './styles/ProductAdmin.styled';

const { images: texts } = TEXTS.adminProducts;

export interface ProductImagesFieldProps {
  images: TProductImage[];
  error?: string;
  onChange: (update: (images: TProductImage[]) => TProductImage[]) => void;
}

export default function ProductImagesField({ images, error, onChange }: ProductImagesFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const [readError, setReadError] = useState<string | null>(null);
  const [isReading, setReading] = useState(false);
  const message = readError ?? error;

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])];
    event.target.value = '';
    setReadError(null);
    setReading(true);
    try {
      const urls = await Promise.all(files.map(resizeImage));
      onChange((current) => {
        const newUrls = [...new Set(urls)].filter((url) => !current.some((image) => image.url === url));
        return [...current, ...newUrls.map((url) => ({ url, alt: '' }))];
      });
    } catch {
      setReadError(texts.invalid);
    } finally {
      setReading(false);
    }
  };

  return (
    <>
      {images.length > 0 && (
        <ImageList>
          {images.map((image, index) => (
            <ImageItem key={image.url}>
              <img src={image.url} alt="" />
              <Input
                label={texts.alt}
                value={image.alt}
                onChange={({ target }) => onChange((current) => current.map((item) => (
                  item.url === image.url ? { ...item, alt: target.value } : item
                )))}
              />
              <ImageActions>
                {index === 0
                  ? <Badge tone="info">{texts.main}</Badge>
                  : (
                    <Button
                      variant="secondary"
                      onClick={() => onChange((current) => [image, ...current.filter((item) => item.url !== image.url)])}
                    >
                      {texts.makeMain}
                    </Button>
                  )}
                <Button variant="secondary" onClick={() => onChange((current) => current.filter((item) => item.url !== image.url))}>
                  {texts.remove}
                </Button>
              </ImageActions>
            </ImageItem>
          ))}
        </ImageList>
      )}
      <div>
        <FileInput
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => void handleFiles(event)}
        />
        <Button
          name="images"
          variant="secondary"
          isLoading={isReading}
          aria-describedby={message ? errorId : undefined}
          onClick={() => inputRef.current?.click()}
        >
          {texts.add}
        </Button>
      </div>
      <MutedText>{texts.hint}</MutedText>
      {message && <FieldError id={errorId} role="alert">{message}</FieldError>}
    </>
  );
}
