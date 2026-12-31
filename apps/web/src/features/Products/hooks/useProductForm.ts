import { useState } from 'react';
import type { TProduct } from '../types/TProduct';
import {
  EMPTY_PRODUCT_FORM,
  toProductForm,
  validateProductForm,
  type TProductForm,
  type TProductFormErrors,
} from '../utils/productForm';

export function useProductForm(product: TProduct | null) {
  const [form, setForm] = useState<TProductForm>(() => (product ? toProductForm(product) : EMPTY_PRODUCT_FORM));
  const [errors, setErrors] = useState<TProductFormErrors>({});

  const setField = <TField extends keyof TProductForm>(field: TField, value: TProductForm[TField]) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const updateImages = (update: (images: TProductForm['images']) => TProductForm['images']) => {
    setForm((current) => ({ ...current, images: update(current.images) }));
    setErrors((current) => ({ ...current, images: undefined }));
  };

  const validate = (): keyof TProductForm | null => {
    const nextErrors = validateProductForm(form);
    setErrors(nextErrors);
    const fields = Object.keys(EMPTY_PRODUCT_FORM) as Array<keyof TProductForm>;
    return fields.find((field) => nextErrors[field]) ?? null;
  };

  return { form, errors, setField, updateImages, validate };
}
