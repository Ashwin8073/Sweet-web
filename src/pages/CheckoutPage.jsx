import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Accordion from '../components/Accordion';
import CartItem from '../components/CartItem';
import Header from '../components/Header';
import PaymentModal from '../components/PaymentModal';
import SuccessPopup from '../components/SuccessPopup';
import { SHOP_CONFIG } from '../config/shopConfig';
import { useCart } from '../context/CartContext';
import {
  createOrderId,
  formatCurrency,
  formatOrderDate,
  getMinimumDeliveryDate,
  openAdminWhatsApp,
} from '../utils/orderUtils';
import './CheckoutPage.css';

const CUSTOMER_KEY = 'sweet-shop-customer';
const LAST_ORDER_KEY = 'sweet-shop-last-order';

const EMPTY_CUSTOMER = {
  name: '',
  mobile: '',
  address: '',
  deliveryDate: '',
};

function getSavedCustomer() {
  try {
    return { ...EMPTY_CUSTOMER, ...(JSON.parse(localStorage.getItem(CUSTOMER_KEY)) || {}) };
  } catch {
    return EMPTY_CUSTOMER;
  }
}

export default function CheckoutPage() {
  const { cart, itemCount, totalAmount, clearCart } = useCart();
  const [cartOpen, setCartOpen] = useState(true);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [customer, setCustomer] = useState(getSavedCustomer);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [error, setError] = useState('');

  const minimumRemaining = Math.max(0, SHOP_CONFIG.minimumOrderAmount - totalAmount);
  const minimumReached = totalAmount >= SHOP_CONFIG.minimumOrderAmount;
  const minDeliveryDate = useMemo(getMinimumDeliveryDate, []);

  useEffect(() => {
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
  }, [customer]);

  const updateCustomer = (event) => {
    const { name, value } = event.target;
    setCustomer((current) => ({ ...current, [name]: value }));
  };

  const openCustomerDetails = () => {
    if (!cart.length) {
      setError('Your cart is empty.');
      return;
    }
    if (!minimumReached) {
      setError(`Add ${formatCurrency(minimumRemaining)} more to reach the minimum order amount.`);
      return;
    }
    setError('');
    setCartOpen(false);
    setDetailsOpen(true);
  };

  const openPayment = (event) => {
    event.preventDefault();
    if (!customer.name.trim() || !customer.mobile.trim() || !customer.address.trim() || !customer.deliveryDate) {
      setError('Please complete all customer and delivery fields.');
      return;
    }
    if (!/^\d{10}$/.test(customer.mobile.replace(/\D/g, ''))) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    setPaymentOpen(true);
  };

  const completeOrder = (method) => {
    const order = {
      orderId: createOrderId(),
      orderDate: formatOrderDate(new Date()),
      deliveryDate: customer.deliveryDate,
      customer: {
        name: customer.name.trim(),
        mobile: customer.mobile.trim(),
        address: customer.address.trim(),
      },
      items: cart,
      totalQuantity: itemCount,
      totalAmount,
      paymentMethod: method === 'cod' ? 'Cash on Delivery' : 'Online',
      paymentStatus: method === 'cod' ? 'Pending - COD' : 'Customer marked as paid',
    };

    localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
    setPaymentOpen(false);
    setCompletedOrder(order);
    openAdminWhatsApp(order);
    clearCart();
  };

  if (!cart.length && !completedOrder) {
    return (
      <>
        <Header />
        <main className="page-container checkout-page">
          <div className="empty-checkout">
            <span>🛒</span>
            <h1>Your cart is empty</h1>
            <p>Add sweets from the home page before placing an order.</p>
            <Link className="primary-button link-button" to="/">
              Browse sweets
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="page-container checkout-page">
        <div className="checkout-heading">
          <p className="eyebrow">Review and order</p>
          <h1>Complete your sweet order</h1>
          <p>Your cart and customer form are arranged as simple accordion steps.</p>
        </div>

        {error && <div className="form-error" role="alert">{error}</div>}

        {!completedOrder && (
          <div className="checkout-layout">
            <div>
              <Accordion
                title="1. Cart items"
                subtitle={`${itemCount} item${itemCount === 1 ? '' : 's'} selected`}
                open={cartOpen}
                onToggle={() => setCartOpen((value) => !value)}
              >
                <div className="cart-list">
                  {cart.map((item) => <CartItem key={item.id} item={item} />)}
                </div>

                <div className="minimum-order-box">
                  <div>
                    <span>Minimum order</span>
                    <strong>{formatCurrency(SHOP_CONFIG.minimumOrderAmount)}</strong>
                  </div>
                  <progress max={SHOP_CONFIG.minimumOrderAmount} value={Math.min(totalAmount, SHOP_CONFIG.minimumOrderAmount)} />
                  <p>
                    {minimumReached
                      ? 'Minimum order value completed.'
                      : `${formatCurrency(minimumRemaining)} more is required.`}
                  </p>
                </div>

                <button className="primary-button full-width" type="button" onClick={openCustomerDetails}>
                  Order now
                </button>
              </Accordion>

              <Accordion
                title="2. Customer and delivery details"
                subtitle="Name, phone, address and delivery date"
                open={detailsOpen}
                onToggle={() => setDetailsOpen((value) => !value)}
                disabled={!minimumReached}
              >
                <form className="customer-form" onSubmit={openPayment}>
                  <label>
                    Customer name
                    <input name="name" value={customer.name} onChange={updateCustomer} placeholder="Enter full name" />
                  </label>

                  <label>
                    Mobile number
                    <input
                      name="mobile"
                      inputMode="numeric"
                      value={customer.mobile}
                      onChange={updateCustomer}
                      placeholder="10-digit mobile number"
                    />
                  </label>

                  <label className="full-field">
                    Delivery address
                    <textarea
                      name="address"
                      value={customer.address}
                      onChange={updateCustomer}
                      placeholder="House number, street, landmark, city and PIN code"
                      rows="4"
                    />
                  </label>

                  <label>
                    Required delivery date
                    <input
                      type="date"
                      name="deliveryDate"
                      min={minDeliveryDate}
                      value={customer.deliveryDate}
                      onChange={updateCustomer}
                    />
                  </label>

                  <div className="form-total">
                    <span>Total amount</span>
                    <strong>{formatCurrency(totalAmount)}</strong>
                  </div>

                  <button className="primary-button full-width full-field" type="submit">
                    Pay / Choose COD
                  </button>
                </form>
              </Accordion>
            </div>

            <aside className="order-summary-card">
              <p className="eyebrow">Order summary</p>
              <h2>{itemCount} total item{itemCount === 1 ? '' : 's'}</h2>
              <div>
                <span>Items amount</span>
                <strong>{formatCurrency(totalAmount)}</strong>
              </div>
              <div>
                <span>Delivery</span>
                <strong>As confirmed by shop</strong>
              </div>
              <hr />
              <div className="summary-total">
                <span>Payable total</span>
                <strong>{formatCurrency(totalAmount)}</strong>
              </div>
              <small>
                Customer details are saved in this browser so the form can be filled automatically next time.
              </small>
            </aside>
          </div>
        )}
      </main>

      {paymentOpen && (
        <PaymentModal
          totalAmount={totalAmount}
          onClose={() => setPaymentOpen(false)}
          onComplete={completeOrder}
        />
      )}

      {completedOrder && (
        <SuccessPopup order={completedOrder} onClose={() => setCompletedOrder(null)} />
      )}
    </>
  );
}
