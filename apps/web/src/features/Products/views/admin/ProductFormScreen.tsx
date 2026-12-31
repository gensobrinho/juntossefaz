import { useId, useRef, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Breadcrumb, Button, ButtonLink, Checkbox, Dialog, Input, Spinner, StatusMessage, Textarea,
} from '@shared/components';
import TEXTS from '@shared/i18n';
import { RoutesEnum } from '@/src/_app/types/RoutesEnum';
import { AdminPage, PageTitle, Panel, PanelTitle } from '../../../../shared/styles/layout';
import { formatCurrency } from '../../../../shared/utils/format';
import { getErrorMessage } from '../../../../shared/utils/getErrorMessage';
import { parseCents } from '../../../../shared/utils/masks';
import { useCategories } from '../../hooks/useCategories';
import { useDeleteProduct } from '../../hooks/useDeleteProduct';
import { useProductById } from '../../hooks/useProductById';
import { useProductForm } from '../../hooks/useProductForm';
import { useSaveProduct } from '../../hooks/useSaveProduct';
import type { TProduct } from '../../types/TProduct';
import { parseStockInput, toProductPayload } from '../../utils/productForm';
import ProductImagesField from './ProductImagesField';
import { FieldError, FormActions, FormColumn, FormLayout, FormRow } from './styles/ProductAdmin.styled';

const { adminProducts: texts } = TEXTS;

function ProductForm({ product }: { product: TProduct | null }) {
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const categoriesId = useId();
  const { form, errors, setField, updateImages, validate } = useProductForm(product);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isDeleteOpen, setDeleteOpen] = useState(false);
  const { categories } = useCategories();
  const { saveProduct, isSaving } = useSaveProduct(product?.id ?? null);
  const { deleteProduct, isDeleting } = useDeleteProduct();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const firstInvalid = validate();
    setSubmitError(firstInvalid ? texts.errors.invalid : null);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    try {
      await saveProduct(toProductPayload(form));
      navigate(RoutesEnum.ADMIN_PRODUCTS);
    } catch (error) {
      setSubmitError(getErrorMessage(error, texts.errors.save));
    }
  };

  const handleDelete = async () => {
    if (!product) {
      return;
    }
    try {
      await deleteProduct(product.id);
      navigate(RoutesEnum.ADMIN_PRODUCTS);
    } catch {
      setDeleteOpen(false);
    }
  };

  return (
    <>
      <FormLayout ref={formRef} onSubmit={handleSubmit} noValidate>
        <FormColumn>
          <Panel>
            <PanelTitle>{texts.sections.info}</PanelTitle>
            <Input
              label={texts.fields.name}
              name="name"
              maxLength={120}
              value={form.name}
              error={errors.name}
              onChange={(event) => setField('name', event.target.value)}
              required
            />
            <Input
              label={texts.fields.category}
              name="category"
              list={categoriesId}
              maxLength={60}
              autoComplete="off"
              helperText={texts.fields.categoryHint}
              value={form.category}
              error={errors.category}
              onChange={(event) => setField('category', event.target.value)}
              required
            />
            <datalist id={categoriesId}>
              {categories.map((category) => <option key={category} value={category} />)}
            </datalist>
            <Input
              label={texts.fields.summary}
              name="summary"
              maxLength={160}
              helperText={texts.fields.summaryHint}
              value={form.summary}
              error={errors.summary}
              onChange={(event) => setField('summary', event.target.value)}
              required
            />
            <Textarea
              label={texts.fields.description}
              name="description"
              rows={7}
              maxLength={5000}
              value={form.description}
              error={errors.description}
              onChange={(event) => setField('description', event.target.value)}
              required
            />
          </Panel>

          <Panel>
            <PanelTitle>{texts.sections.images}</PanelTitle>
            <ProductImagesField
              images={form.images}
              error={errors.images}
              onChange={updateImages}
            />
          </Panel>
        </FormColumn>

        <FormColumn>
          <Panel>
            <PanelTitle>{texts.sections.sale}</PanelTitle>
            <FormRow>
              <Input
                label={texts.fields.price}
                name="priceInCents"
                inputMode="numeric"
                value={formatCurrency(form.priceInCents)}
                error={errors.priceInCents}
                onChange={(event) => setField('priceInCents', parseCents(event.target.value))}
                required
              />
              <Input
                label={texts.fields.stock}
                name="stock"
                inputMode="numeric"
                value={form.stock}
                error={errors.stock}
                onChange={(event) => setField('stock', parseStockInput(event.target.value))}
                required
              />
            </FormRow>
          </Panel>

          <Panel>
            <PanelTitle>{texts.sections.visibility}</PanelTitle>
            <Checkbox
              label={texts.fields.isActive}
              helperText={texts.fields.isActiveHint}
              checked={form.isActive}
              onChange={(event) => setField('isActive', event.target.checked)}
            />
            <Checkbox
              label={texts.fields.isFeatured}
              checked={form.isFeatured}
              onChange={(event) => setField('isFeatured', event.target.checked)}
            />
          </Panel>

          <FormActions>
            {submitError && <FieldError role="alert">{submitError}</FieldError>}
            <Button type="submit" fullWidth isLoading={isSaving}>{texts.save}</Button>
            <ButtonLink variant="secondary" fullWidth to={RoutesEnum.ADMIN_PRODUCTS}>{TEXTS.common.cancel}</ButtonLink>
            {product && (
              <Button variant="danger" fullWidth onClick={() => setDeleteOpen(true)}>{texts.delete}</Button>
            )}
          </FormActions>
        </FormColumn>
      </FormLayout>

      <Dialog
        open={isDeleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={texts.deleteDialog.title}
        description={texts.deleteDialog.description}
        primaryButtonLabel={texts.delete}
        primaryButtonVariant="danger"
        primaryButtonAction={() => void handleDelete()}
        isPrimaryLoading={isDeleting}
        secondaryButtonLabel={TEXTS.common.cancel}
      />
    </>
  );
}

function ProductEditor({ id }: { id: string }) {
  const { product, isLoading, isNotFound, refetch } = useProductById(id);

  if (isLoading) {
    return <Spinner centered size={28} />;
  }
  if (product) {
    return <ProductForm product={product} />;
  }
  if (isNotFound) {
    return (
      <StatusMessage title={texts.errors.notFound}>
        <ButtonLink variant="secondary" to={RoutesEnum.ADMIN_PRODUCTS}>{texts.backToList}</ButtonLink>
      </StatusMessage>
    );
  }
  return <StatusMessage onRetry={() => void refetch()} />;
}

export default function ProductFormScreen() {
  const { id } = useParams<{ id: string }>();
  const title = id ? texts.edit : texts.create;

  return (
    <AdminPage>
      <Breadcrumb items={[{ label: texts.title, to: RoutesEnum.ADMIN_PRODUCTS }, { label: title }]} />
      <PageTitle>{title}</PageTitle>
      {id ? <ProductEditor key={id} id={id} /> : <ProductForm product={null} />}
    </AdminPage>
  );
}
