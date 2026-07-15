import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import SweetCard from '../components/SweetCard';
import { useCart } from '../context/CartContext';
import { sweets } from '../data/sweets';
import { formatCurrency } from '../utils/orderUtils';
import './HomePage.css';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const { itemCount, totalAmount } = useCart();

  const filteredSweets = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return sweets;
    return sweets.filter((sweet) =>
      `${sweet.name} ${sweet.category} ${sweet.description}`.toLowerCase().includes(query),
    );
  }, [search]);

  return (
    <>
      <Header />
      <main className="page-container home-page">
        <section className="hero-section">
          <div className="hero-copy">
            <p className="eyebrow">Serving Sweet Lovers Every Day 💜</p>
            <h1>Celebrate every moment with <span>something sweet.</span></h1>
            <p>Discover freshly prepared traditional sweets, choose your quantity and place your order in a few simple steps.</p>
            <div className="hero-actions">
              <a className="hero-cta" href="#sweet-menu">Explore the sweets →</a>
              <div className="hero-badge">
                <span>Minimum order</span>
                <strong>₹1,000</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="search-panel" aria-label="Search sweets">
          <label htmlFor="sweet-search">Search sweets</label>
          <div>
            <span>⌕</span>
            <input
              id="sweet-search"
              type="search"
              placeholder="Search by name or category"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </section>

        <section className="product-section" id="sweet-menu">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Our menu</p>
              <h2>Sweet selection</h2>
            </div>
            <span>{filteredSweets.length} products</span>
          </div>

          {filteredSweets.length > 0 ? (
            <div className="product-list">
              {filteredSweets.map((product) => (
                <SweetCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="empty-state">No sweets found for “{search}”.</div>
          )}
        </section>
      </main>

      {itemCount > 0 && (
        <div className="floating-cart-bar">
          <div>
            <small>{itemCount} item{itemCount === 1 ? '' : 's'} in cart</small>
            <strong>{formatCurrency(totalAmount)}</strong>
          </div>
          <Link to="/checkout">View cart & order</Link>
        </div>
      )}
    </>
  );
}
