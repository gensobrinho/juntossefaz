import { useNavigate } from 'react-router-dom';
import { Button, Drawer, QuantityStepper } from '@shared/components';
import TEXTS from '@shared/i18n';
import { RoutesEnum } from '@/src/_app/types/RoutesEnum';
import { formatCurrency } from '../../../shared/utils/format';
import { useCart } from '../hooks/useCart';
import {
  CartFooter,
  CartItem,
  CartList,
  EmptyCart,
  ItemControls,
  ItemInfo,
  RemoveButton,
  SubtotalRow,
} from './styles/CartDrawer.styled';

export default function CartDrawer() {
  const navigate = useNavigate();
  const { items, isOpen, subtotalInCents, closeCart, changeQuantity, removeItem } = useCart();

  const goTo = (route: RoutesEnum) => {
    closeCart();
    navigate(route);
  };

  return (
    <Drawer
      open={isOpen}
      onClose={closeCart}
      title={TEXTS.cart.title}
      footer={items.length > 0 && (
        <CartFooter>
          <SubtotalRow>
            <span>{TEXTS.cart.subtotal}</span>
            <strong>{formatCurrency(subtotalInCents)}</strong>
          </SubtotalRow>
          <p>{TEXTS.cart.shippingNote}</p>
          <Button fullWidth onClick={() => goTo(RoutesEnum.CHECKOUT)}>{TEXTS.cart.checkout}</Button>
        </CartFooter>
      )}
    >
      {items.length === 0 ? (
        <EmptyCart>
          <p>{TEXTS.cart.empty}</p>
          <Button variant="secondary" onClick={() => goTo(RoutesEnum.PRODUCTS)}>{TEXTS.cart.emptyAction}</Button>
        </EmptyCart>
      ) : (
        <CartList>
          {items.map((item) => (
            <CartItem key={item.productId}>
              {item.imageUrl && <img src={item.imageUrl} alt="" width={88} height={88} />}
              <ItemInfo>
                <span>{item.name}</span>
                <strong>{formatCurrency(item.unitPriceInCents * item.quantity)}</strong>
                <ItemControls>
                  <QuantityStepper
                    value={item.quantity}
                    max={item.maxQuantity}
                    itemName={item.name}
                    onChange={(quantity) => changeQuantity(item.productId, quantity)}
                  />
                  <RemoveButton
                    type="button"
                    aria-label={TEXTS.cart.removeItem(item.name)}
                    onClick={() => removeItem(item.productId)}
                  >
                    {TEXTS.cart.remove}
                  </RemoveButton>
                </ItemControls>
              </ItemInfo>
            </CartItem>
          ))}
        </CartList>
      )}
    </Drawer>
  );
}
