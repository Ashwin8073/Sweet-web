import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './Header.css';

export default function Header() {
  const { itemCount } = useCart();
  const location = useLocation();

  return (
    <header className="site-header">
      <div>
        <Link className="brand" to="/">
          <span className="brand-mark">🍬</span>
          <span>
            <strong>Sweet Delights</strong>
            <small>Freshly prepared</small>
          </span>
        </Link>
      </div>

      <nav className="header-actions" aria-label="Primary navigation">
        {location.pathname !== '/' && (
          <Link className="header-link" to="/">
            Home
          </Link>
        )}
        <Link className="cart-link" to="/checkout" aria-label={`Cart with ${itemCount} items`}>
          🛒
          <span>Cart</span>
          {itemCount > 0 && <b>{itemCount}</b>}
        </Link>
      </nav>
    </header>
  );
}
