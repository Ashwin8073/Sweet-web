import { Link } from 'react-router-dom';
import { formatCurrency } from '../utils/orderUtils';
import './SuccessPopup.css';

export default function SuccessPopup({ order, onClose }) {
  return (
    <div className="modal-backdrop">
      <section className="success-popup" role="dialog" aria-modal="true">
        <div className="success-icon">✓</div>
        <p className="eyebrow">Order completed</p>
        <h2>{order.paymentMethod === 'Cash on Delivery' ? 'Order placed successfully' : 'Payment marked successful'}</h2>
        <p>
          Your order details are ready for the shop owner on WhatsApp.
        </p>

        <div className="success-summary">
          <span>Order ID</span>
          <strong>{order.orderId}</strong>
          <span>Total</span>
          <strong>{formatCurrency(order.totalAmount)}</strong>
        </div>

        <button className="secondary-button full-width" type="button" onClick={onClose}>
          Close
        </button>
        <Link className="primary-button full-width link-button" to="/">
          Continue shopping
        </Link>
      </section>
    </div>
  );
}
