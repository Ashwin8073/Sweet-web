import { useState } from 'react';
import { SHOP_CONFIG } from '../config/shopConfig';
import { formatCurrency } from '../utils/orderUtils';
import './PaymentModal.css';

export default function PaymentModal({ totalAmount, onClose, onComplete }) {
  const [method, setMethod] = useState('');
  const [paymentPageOpened, setPaymentPageOpened] = useState(false);

  const handleOnlinePayment = () => {
    window.open(SHOP_CONFIG.onlinePaymentUrl, '_blank', 'noopener,noreferrer');
    setPaymentPageOpened(true);
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="payment-modal" role="dialog" aria-modal="true" aria-labelledby="payment-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close payment options">
          ×
        </button>

        <p className="eyebrow">Final step</p>
        <h2 id="payment-title">Choose payment method</h2>
        <p className="payment-total">Payable amount: <strong>{formatCurrency(totalAmount)}</strong></p>

        <label className={`payment-option ${method === 'online' ? 'selected' : ''}`}>
          <input type="radio" name="payment" value="online" onChange={() => setMethod('online')} />
          <span>
            <strong>Online payment</strong>
            <small>Open the configured payment page.</small>
          </span>
        </label>

        <label className={`payment-option ${method === 'cod' ? 'selected' : ''}`}>
          <input type="radio" name="payment" value="cod" onChange={() => setMethod('cod')} />
          <span>
            <strong>Cash on delivery</strong>
            <small>Pay when the shop delivers your order.</small>
          </span>
        </label>

        {method === 'online' && (
          <div className="online-payment-box">
            <p>
              This frontend-only project cannot verify a real payment automatically. Open your payment link, then confirm after paying.
            </p>
            <button className="secondary-button full-width" type="button" onClick={handleOnlinePayment}>
              Open payment page
            </button>
          </div>
        )}

        <button
          className="primary-button full-width"
          type="button"
          disabled={!method || (method === 'online' && !paymentPageOpened)}
          onClick={() => onComplete(method)}
        >
          {method === 'cod' ? 'Place COD order' : 'I have completed payment'}
        </button>
      </section>
    </div>
  );
}
