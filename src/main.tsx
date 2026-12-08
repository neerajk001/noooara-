import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

type Product = {
  id: number;
  name: string;
  price: number;
  image: string;
  colour: string;
  category: string;
  occasion: string;
  description: string;
  tag: string;
};
type Item = { id: number; size: string; quantity: number };
type Page = 'home' | 'collection' | 'product' | 'bag' | 'checkout' | 'success' | 'story';
const products: Product[] = [
  {
    id: 1,
    name: 'Malhar Kurta Set',
    price: 3490,
    image: '/malhar.png',
    colour: 'Ivory',
    category: 'Kurta Sets',
    occasion: 'Everyday',
    tag: 'BESTSELLER',
    description:
      'A little colour for wherever the day takes you. Our signature floral print meets a relaxed, easy silhouette.',
  },
  {
    id: 2,
    name: 'Reva Kurta Set',
    price: 3290,
    image: '/reva.png',
    colour: 'Plum',
    category: 'Kurta Sets',
    occasion: 'Workwear',
    tag: 'NEW ARRIVAL',
    description:
      'A statement in soft cotton. Made for workdays, slow days, and everything in between.',
  },
  {
    id: 3,
    name: 'Aabha Kurta Set',
    price: 3490,
    image: '/aabha.png',
    colour: 'Vermilion',
    category: 'Kurta Sets',
    occasion: 'Festive',
    tag: 'LIMITED EDIT',
    description: 'An expressive print and a silhouette you can wear on repeat.',
  },
  {
    id: 4,
    name: 'Neel Cotton Kurta',
    price: 2490,
    image: '/neel.png',
    colour: 'Indigo',
    category: 'Kurtas',
    occasion: 'Everyday',
    tag: 'EVERYDAY FAVOURITE',
    description: 'A fresh take on a forever favourite, made for everyday ease.',
  },
  {
    id: 5,
    name: 'Gul Cotton Co-ord',
    price: 3190,
    image: '/malhar.png',
    colour: 'Ivory',
    category: 'Co-ords',
    occasion: 'Workwear',
    tag: 'NEW ARRIVAL',
    description: 'A joyful matching set with effortless appeal.',
  },
  {
    id: 6,
    name: 'Vana Kurta Set',
    price: 3290,
    image: '/vana.png',
    colour: 'Mustard',
    category: 'Kurta Sets',
    occasion: 'Festive',
    tag: 'JUST LANDED',
    description: 'A little sunshine, stitched into a breezy everyday set.',
  },
];
const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const money = (price: number) => `₹${price.toLocaleString('en-IN')}`;
const readCart = (): Item[] => {
  try {
    const data: unknown = JSON.parse(localStorage.getItem('nooraa-bag') || '[]');
    return Array.isArray(data)
      ? data.filter(
          (x): x is Item =>
            x &&
            typeof x === 'object' &&
            products.some((p) => p.id === x.id) &&
            sizes.includes(x.size) &&
            Number.isInteger(x.quantity) &&
            x.quantity > 0,
        )
      : [];
  } catch {
    return [];
  }
};

function Flower({ className = '' }: { className?: string }) {
  return (
    <svg className={`flower ${className}`} viewBox="0 0 160 160" aria-hidden="true">
      <g fill="currentColor">
        <ellipse cx="80" cy="39" rx="17" ry="35" />
        <ellipse cx="80" cy="39" rx="17" ry="35" transform="rotate(60 80 80)" />
        <ellipse cx="80" cy="39" rx="17" ry="35" transform="rotate(120 80 80)" />
        <ellipse cx="80" cy="39" rx="17" ry="35" transform="rotate(180 80 80)" />
        <ellipse cx="80" cy="39" rx="17" ry="35" transform="rotate(240 80 80)" />
        <ellipse cx="80" cy="39" rx="17" ry="35" transform="rotate(300 80 80)" />
        <circle cx="80" cy="80" r="11" />
      </g>
    </svg>
  );
}

function App() {
  const [page, setPage] = useState<Page>('home');
  const [product, setProduct] = useState(products[0]);
  const [size, setSize] = useState('');
  const [cart, setCart] = useState<Item[]>(readCart);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [category, setCategory] = useState('All');
  const [occasion, setOccasion] = useState('All');
  const [sort, setSort] = useState('Featured');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [guide, setGuide] = useState(false);
  const [toast, setToast] = useState('');
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState(false);
  const [codeMessage, setCodeMessage] = useState('');
  const [payment, setPayment] = useState('Cash on delivery');
  const [delivery, setDelivery] = useState('Standard');
  const [subscribed, setSubscribed] = useState(false);
  const [order, setOrder] = useState('');
  useEffect(() => {
    localStorage.setItem('nooraa-bag', JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);
  const go = (next: Page) => {
    setPage(next);
    setSearchOpen(false);
    setMenu(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openCollection = (next = 'All', nextOccasion = 'All') => {
    setCategory(next);
    setOccasion(nextOccasion);
    setQuery('');
    go('collection');
  };
  const openProduct = (next: Product) => {
    setProduct(next);
    setSize('');
    go('product');
  };
  const count = cart.reduce((n, x) => n + x.quantity, 0);
  const subtotal = cart.reduce(
    (n, x) => n + (products.find((p) => p.id === x.id)?.price || 0) * x.quantity,
    0,
  );
  const savings = discount ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal && subtotal - savings < 2999 ? 99 : 0;
  const express = page === 'checkout' && delivery === 'Express' ? 150 : 0;
  const total = subtotal - savings + shipping + express;
  const filtered = useMemo(() => {
    const items = products.filter(
      (p) =>
        (category === 'All' || p.category === category) &&
        (occasion === 'All' || p.occasion === occasion) &&
        `${p.name} ${p.colour} ${p.category}`.toLowerCase().includes(query.toLowerCase()),
    );
    if (sort === 'Price: Low to high') items.sort((a, b) => a.price - b.price);
    if (sort === 'Price: High to low') items.sort((a, b) => b.price - a.price);
    return items;
  }, [category, occasion, query, sort]);
  const add = () => {
    if (!size) {
      setToast('Please choose your size first.');
      return;
    }
    setCart((items) => {
      const found = items.find((i) => i.id === product.id && i.size === size);
      return found
        ? items.map((i) => (i === found ? { ...i, quantity: i.quantity + 1 } : i))
        : [...items, { id: product.id, size, quantity: 1 }];
    });
    setToast(`${product.name} added to your bag.`);
  };
  const updateQty = (id: number, selectedSize: string, diff: number) =>
    setCart((items) =>
      items
        .map((i) =>
          i.id === id && i.size === selectedSize ? { ...i, quantity: i.quantity + diff } : i,
        )
        .filter((i) => i.quantity > 0),
    );
  const toggleFavorite = (id: number) => {
    setFavorites((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );
    setToast(
      favorites.includes(id) ? 'Removed from your favourites.' : 'Added to your favourites.',
    );
  };
  const card = (p: Product, i: number) => (
    <article className="product-card" key={p.id} style={{ '--index': i } as React.CSSProperties}>
      <div className="card-image">
        <button
          className="image-button"
          onClick={() => openProduct(p)}
          aria-label={`View ${p.name}`}
        >
          <img src={p.image} alt={`${p.name}, ${p.colour} printed Indian outfit`} />
          <span className="card-cta">
            DISCOVER THE DETAILS <span>↗</span>
          </span>
        </button>
        <span className="card-tag">{p.tag}</span>
        <button
          className={`heart ${favorites.includes(p.id) ? 'hearted' : ''}`}
          aria-label={`${favorites.includes(p.id) ? 'Remove' : 'Add'} ${p.name} ${favorites.includes(p.id) ? 'from' : 'to'} favourites`}
          onClick={() => toggleFavorite(p.id)}
        >
          {favorites.includes(p.id) ? '♥' : '♡'}
        </button>
      </div>
      <button className="card-copy" onClick={() => openProduct(p)}>
        <span>
          <strong>{p.name}</strong>
          <small>
            {p.colour} / {p.category}
          </small>
        </span>
        <b>{money(p.price)}</b>
      </button>
    </article>
  );
  const summary = (
    <div className="summary">
      <div className="summary-title">
        <span>THE LITTLE DETAILS</span>
        <Flower />
      </div>
      <h2>
        Order summary<span>.</span>
      </h2>
      {cart.map((item) => {
        const p = products.find((x) => x.id === item.id)!;
        return (
          <div className="summary-product" key={`${p.id}-${item.size}`}>
            <img src={p.image} alt="" />
            <div>
              <strong>{p.name}</strong>
              <small>
                SIZE {item.size} / QTY {item.quantity}
              </small>
            </div>
            <b>{money(p.price * item.quantity)}</b>
          </div>
        );
      })}
      <div className="summary-line">
        <span>Subtotal</span>
        <span>{money(subtotal)}</span>
      </div>
      {discount && (
        <div className="summary-line">
          <span>HELLO10</span>
          <span>−{money(savings)}</span>
        </div>
      )}
      <div className="summary-line">
        <span>Shipping</span>
        <span>{shipping ? money(shipping) : 'Complimentary'}</span>
      </div>
      {express > 0 && (
        <div className="summary-line">
          <span>Express delivery</span>
          <span>{money(express)}</span>
        </div>
      )}
      <div className="summary-total">
        <span>Total</span>
        <strong>{money(total)}</strong>
      </div>
      <p>Inclusive of all taxes</p>
    </div>
  );

  return (
    <>
      <div className="topline">
        <span>A LITTLE MORE COLOUR. A LITTLE MORE YOU.</span>
        <span>COMPLIMENTARY SHIPPING ABOVE ₹2,999 &nbsp; ✳</span>
      </div>
      <header className="header">
        <button className="menu-button icon" onClick={() => setMenu(!menu)} aria-label="Open menu">
          ☰
        </button>
        <button className="logo" onClick={() => go('home')}>
          nooraa<span>✳</span>
        </button>
        <nav className={menu ? 'nav open' : 'nav'}>
          <button onClick={() => openCollection()}>SHOP ALL</button>
          <button onClick={() => openCollection('Kurta Sets')}>KURTA SETS</button>
          <button onClick={() => openCollection('Co-ords')}>CO-ORDS</button>
          <button onClick={() => go('story')}>OUR STORY</button>
        </nav>
        <div className="header-actions">
          <button className="icon" aria-label="Search" onClick={() => setSearchOpen(!searchOpen)}>
            ⌕
          </button>
          <button
            className="icon heart-nav"
            aria-label={`Favourites ${favorites.length}`}
            onClick={() => {
              setToast(
                favorites.length
                  ? `${favorites.length} favourite${favorites.length === 1 ? '' : 's'} saved in this visit.`
                  : 'Tap a heart to save your favourites.',
              );
            }}
          >
            ♡<span>{favorites.length || ''}</span>
          </button>
          <button className="bag-link" onClick={() => go('bag')}>
            BAG <span>{count}</span>
          </button>
        </div>
      </header>
      {searchOpen && (
        <form
          className="searchbar"
          onSubmit={(e) => {
            e.preventDefault();
            setCategory('All');
            setOccasion('All');
            go('collection');
          }}
        >
          <label htmlFor="search">LOOKING FOR SOMETHING?</label>
          <input
            id="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try kurta, indigo, co-ord..."
          />
          <button>SEARCH ↗</button>
        </form>
      )}
      {toast && (
        <div className="toast" role="status">
          <Flower />
          {toast}
          <button onClick={() => setToast('')} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}
      <main key={page} className="page-enter">
        {page === 'home' && (
          <>
            <section className="hero">
              <div className="hero-image">
                <img
                  src="/hero.png"
                  alt="Woman in a floral cotton kurta against a cobalt blue wall"
                />
                <div className="hero-shade" />
                <div className="hero-copy">
                  <div className="hero-kicker">THE EVERYDAY EDIT &nbsp; / &nbsp; 01</div>
                  <h1>
                    A little
                    <br />
                    more <em>you.</em>
                  </h1>
                  <p>
                    For the colour-filled days
                    <br />
                    and everything in between.
                  </p>
                  <button className="button red" onClick={() => openCollection()}>
                    SHOP THE EDIT <span>↗</span>
                  </button>
                </div>
                <div className="hero-bottom">
                  A NEW KIND OF EVERYDAY &nbsp; ✳ &nbsp; DESIGNED IN INDIA
                </div>
              </div>
              <aside className="hero-aside">
                <Flower className="aside-flower" />
                <div className="aside-index">
                  <span>THE NOORAA INDEX</span>
                  {[
                    ['01', 'THE EVERYDAY EDIT', 'Everyday'],
                    ['02', 'WORK & ELSEWHERE', 'Workwear'],
                    ['03', 'FESTIVE COTTONS', 'Festive'],
                  ].map(([n, label, o]) => (
                    <button key={n} onClick={() => openCollection('All', o)}>
                      <small>{n}</small>
                      <strong>{label}</strong>
                      <b>↗</b>
                    </button>
                  ))}
                </div>
                <p>
                  MADE FOR YOUR
                  <br />
                  <em>everyday stories.</em>
                </p>
              </aside>
            </section>
            <div className="marquee">
              <div>
                MADE FOR REAL LIFE ✳ &nbsp; PRINTS WITH PERSONALITY ✳ &nbsp; A LITTLE MORE YOU ✳
                &nbsp; MADE FOR REAL LIFE ✳ &nbsp; PRINTS WITH PERSONALITY ✳
              </div>
            </div>
            <section className="intro container">
              <div>
                <span className="eyebrow">01 / THE COLLECTION</span>
                <h2>
                  Good days
                  <br />
                  <em>start here.</em>
                </h2>
              </div>
              <div>
                <p>
                  Clothes to live in, prints to love. Meet the pieces that bring a little more joy
                  to the everyday.
                </p>
                <button className="text-link" onClick={() => openCollection()}>
                  EXPLORE ALL STYLES ↗
                </button>
              </div>
              <Flower />
            </section>
            <section className="container">
              <div className="products-grid">{products.slice(0, 4).map(card)}</div>
            </section>
            <section className="story-block">
              <div className="story-image">
                <img src="/reva.png" alt="A woman wearing a plum printed kurta" />
                <span>THE ART OF EVERYDAY / 02</span>
              </div>
              <div className="story-copy">
                <Flower />
                <span className="eyebrow">A NOTE FROM NOORAA</span>
                <h2>
                  Made to be
                  <br />
                  <em>worn, lived in</em>
                  <br />& loved.
                </h2>
                <p>
                  Inspired by the beauty of Indian prints and the little moments that make a day
                  your own. Thoughtful cottons, easy shapes, and colour that feels like you.
                </p>
                <button className="text-link" onClick={() => go('story')}>
                  A LITTLE ABOUT US ↗
                </button>
              </div>
            </section>
            <section className="container edits">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">02 / DRESS FOR YOUR DAY</span>
                  <h2>
                    Find your <em>kind of lovely.</em>
                  </h2>
                </div>
                <button className="text-link" onClick={() => openCollection()}>
                  VIEW ALL ↗
                </button>
              </div>
              <div className="edit-grid">
                {[
                  ['Everyday', '/malhar.png', '01'],
                  ['Workwear', '/neel.png', '02'],
                  ['Festive', '/aabha.png', '03'],
                ].map(([title, img, n]) => (
                  <button key={title} onClick={() => openCollection('All', title)}>
                    <img src={img} alt="" />
                    <span>
                      <small>{n} / THE EDIT</small>
                      {title}
                      <b>↗</b>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}
        {page === 'collection' && (
          <section className="container collection">
            <div className="breadcrumbs">
              <button onClick={() => go('home')}>HOME</button> / THE COLLECTION
            </div>
            <div className="collection-title">
              <div>
                <span className="eyebrow">COLOUR FOR EVERY DAY / 01</span>
                <h1>
                  The everyday
                  <br />
                  <em>edit.</em>
                </h1>
              </div>
              <p>
                Breathable cottons, uplifting prints, and easy silhouettes — for wherever the day
                takes you.
              </p>
              <Flower />
            </div>
            <div className="filter-bar">
              <div className="filter-tabs">
                {['All', 'Kurta Sets', 'Kurtas', 'Co-ords'].map((c) => (
                  <button
                    key={c}
                    className={category === c ? 'active' : ''}
                    onClick={() => setCategory(c)}
                  >
                    {c.toUpperCase()}
                  </button>
                ))}
              </div>
              <div className="selects">
                <label>
                  OCCASION{' '}
                  <select value={occasion} onChange={(e) => setOccasion(e.target.value)}>
                    {['All', 'Everyday', 'Workwear', 'Festive'].map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </label>
                <label>
                  SORT{' '}
                  <select value={sort} onChange={(e) => setSort(e.target.value)}>
                    {['Featured', 'Price: Low to high', 'Price: High to low'].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
            <div className="result-line">
              <span>
                {filtered.length} STYLES TO LOVE {query && ` / SEARCH: ${query.toUpperCase()}`}
              </span>
              {(query || category !== 'All' || occasion !== 'All') && (
                <button
                  onClick={() => {
                    setQuery('');
                    setCategory('All');
                    setOccasion('All');
                  }}
                >
                  CLEAR FILTERS ×
                </button>
              )}
            </div>
            {filtered.length ? (
              <div className="products-grid collection-grid">{filtered.map(card)}</div>
            ) : (
              <div className="empty">
                <Flower />
                <h2>Nothing here just yet.</h2>
                <p>Try another search or filter.</p>
                <button
                  className="button plum"
                  onClick={() => {
                    setQuery('');
                    setCategory('All');
                    setOccasion('All');
                  }}
                >
                  SEE ALL STYLES ↗
                </button>
              </div>
            )}
          </section>
        )}
        {page === 'product' && (
          <section className="container product-page">
            <div className="breadcrumbs">
              <button onClick={() => go('home')}>HOME</button> /{' '}
              <button onClick={() => openCollection()}>THE COLLECTION</button> /{' '}
              {product.name.toUpperCase()}
            </div>
            <div className="product-detail">
              <div className="detail-photo">
                <img src={product.image} alt={product.name} />
                <span className="photo-label">A LITTLE MORE YOU / NO. 0{product.id}</span>
                <button
                  className={`heart detail-heart ${favorites.includes(product.id) ? 'hearted' : ''}`}
                  aria-label="Toggle favourite"
                  onClick={() => toggleFavorite(product.id)}
                >
                  {favorites.includes(product.id) ? '♥' : '♡'}
                </button>
              </div>
              <div className="detail-copy">
                <div className="eyebrow">THE EVERYDAY EDIT / {product.tag}</div>
                <h1>
                  {product.name}
                  <em>.</em>
                </h1>
                <div className="price">
                  {money(product.price)} <span>INCLUSIVE OF ALL TAXES</span>
                </div>
                <p className="description">{product.description}</p>
                <div className="option">
                  <div className="option-heading">
                    COLOUR <span>{product.colour.toUpperCase()}</span>
                  </div>
                  <span className={`swatch colour-${product.colour.toLowerCase()}`} />
                </div>
                <div className="option">
                  <div className="option-heading">
                    SELECT YOUR SIZE <button onClick={() => setGuide(true)}>SIZE GUIDE ↗</button>
                  </div>
                  <div className="sizes">
                    {sizes.map((s) => (
                      <button
                        className={size === s ? 'selected' : ''}
                        onClick={() => setSize(s)}
                        key={s}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <button className="button red full" onClick={add}>
                  ADD TO BAG <span>↗</span>
                </button>
                <div className="detail-benefits">
                  <span>✳ &nbsp; EASY EVERYDAY COTTONS</span>
                  <span>◇ &nbsp; PAN-INDIA DELIVERY</span>
                </div>
                <details>
                  <summary>
                    THE DETAILS <span>+</span>
                  </summary>
                  <p>
                    Printed cotton. Relaxed silhouette. Product specifications are illustrative in
                    this demo.
                  </p>
                </details>
                <details>
                  <summary>
                    CARE & CONSIDERATION <span>+</span>
                  </summary>
                  <p>Wash gently in cold water. Line dry in the shade.</p>
                </details>
                <details>
                  <summary>
                    SHIPPING & RETURNS <span>+</span>
                  </summary>
                  <p>Delivery and returns are simulated for this concept store.</p>
                </details>
              </div>
            </div>
            <div className="section-heading more">
              <div>
                <span className="eyebrow">A LITTLE MORE TO LOVE</span>
                <h2>
                  You may <em>also like.</em>
                </h2>
              </div>
              <button className="text-link" onClick={() => openCollection()}>
                SEE THE COLLECTION ↗
              </button>
            </div>
            <div className="products-grid">
              {products
                .filter((p) => p.id !== product.id)
                .slice(0, 4)
                .map(card)}
            </div>
          </section>
        )}
        {page === 'bag' && (
          <section className="container bag-page">
            <div className="breadcrumbs">
              <button onClick={() => go('home')}>HOME</button> / YOUR BAG
            </div>
            <div className="page-title">
              <div>
                <span className="eyebrow">A FEW THINGS TO LOVE</span>
                <h1>
                  Your bag <em>({count}).</em>
                </h1>
              </div>
              <button className="text-link" onClick={() => openCollection()}>
                CONTINUE EXPLORING ↗
              </button>
            </div>
            {cart.length ? (
              <div className="bag-layout">
                <div>
                  <div className="bag-head">
                    <span>YOUR SELECTION</span>
                    <span>QUANTITY</span>
                    <span>TOTAL</span>
                  </div>
                  {cart.map((item) => {
                    const p = products.find((x) => x.id === item.id)!;
                    return (
                      <div className="bag-item" key={`${item.id}-${item.size}`}>
                        <button className="bag-image" onClick={() => openProduct(p)}>
                          <img src={p.image} alt={p.name} />
                        </button>
                        <div className="bag-product">
                          <button onClick={() => openProduct(p)}>{p.name}</button>
                          <p>
                            {p.colour} / Size {item.size}
                          </p>
                          <strong>{money(p.price)}</strong>
                          <button
                            className="remove"
                            onClick={() => setCart((items) => items.filter((x) => x !== item))}
                          >
                            REMOVE
                          </button>
                        </div>
                        <div className="quantity">
                          <button
                            aria-label="Decrease quantity"
                            onClick={() => updateQty(item.id, item.size, -1)}
                          >
                            −
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            aria-label="Increase quantity"
                            onClick={() => updateQty(item.id, item.size, 1)}
                          >
                            +
                          </button>
                        </div>
                        <strong className="item-total">{money(p.price * item.quantity)}</strong>
                      </div>
                    );
                  })}
                  <div className="discount">
                    <label htmlFor="discount">A LITTLE SOMETHING EXTRA?</label>
                    <div>
                      <input
                        id="discount"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="Enter discount code"
                      />
                      <button
                        onClick={() => {
                          const valid = code.trim().toUpperCase() === 'HELLO10';
                          setDiscount(valid);
                          setCodeMessage(
                            valid
                              ? 'HELLO10 applied: 10% off.'
                              : 'Code not recognised. Try HELLO10.',
                          );
                        }}
                      >
                        APPLY ↗
                      </button>
                    </div>
                    <p>{codeMessage || 'Try HELLO10 for 10% off your demo order.'}</p>
                  </div>
                </div>
                <aside>
                  {summary}
                  <button
                    className="button red full checkout-button"
                    onClick={() => go('checkout')}
                  >
                    CONTINUE TO CHECKOUT <span>↗</span>
                  </button>
                  <p className="demo-note">THIS IS A DEMO. NO PAYMENT WILL BE COLLECTED.</p>
                </aside>
              </div>
            ) : (
              <div className="empty">
                <Flower />
                <h2>Your bag is waiting.</h2>
                <p>There's a little something for every day.</p>
                <button className="button plum" onClick={() => openCollection()}>
                  EXPLORE THE EDIT ↗
                </button>
              </div>
            )}
          </section>
        )}
        {page === 'checkout' && (
          <section className="container checkout-page">
            <div className="breadcrumbs">
              <button onClick={() => go('bag')}>BAG</button> / CHECKOUT
            </div>
            <div className="page-title">
              <div>
                <span className="eyebrow">ALMOST YOURS</span>
                <h1>
                  Checkout<em>.</em>
                </h1>
              </div>
            </div>
            <div className="demo-banner">
              THIS IS A DEMO. PLEASE USE FICTIONAL DETAILS. NO REAL ORDER OR PAYMENT WILL BE
              PROCESSED.
            </div>
            {cart.length ? (
              <div className="checkout-layout">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setOrder(`NR${Math.floor(100000 + Math.random() * 900000)}`);
                    setCart([]);
                    setDiscount(false);
                    go('success');
                  }}
                >
                  <div className="form-section">
                    <h2>01 / Contact</h2>
                    <label>
                      Email address
                      <input required type="email" placeholder="you@example.com" />
                    </label>
                  </div>
                  <div className="form-section">
                    <h2>02 / Delivery address</h2>
                    <div className="form-grid">
                      <label>
                        First name
                        <input required placeholder="First name" />
                      </label>
                      <label>
                        Last name
                        <input required placeholder="Last name" />
                      </label>
                      <label className="wide">
                        Address
                        <input required placeholder="Street address" />
                      </label>
                      <label>
                        City
                        <input required placeholder="City" />
                      </label>
                      <label>
                        State
                        <input required placeholder="State" />
                      </label>
                      <label>
                        PIN code
                        <input
                          required
                          inputMode="numeric"
                          pattern="[0-9]{6}"
                          title="Enter a six-digit PIN code"
                          placeholder="6-digit PIN"
                        />
                      </label>
                      <label>
                        Phone
                        <input required type="tel" placeholder="Phone number" />
                      </label>
                    </div>
                  </div>
                  <div className="form-section">
                    <h2>03 / Delivery</h2>
                    {['Standard', 'Express'].map((m) => (
                      <label className="radio" key={m}>
                        <input
                          type="radio"
                          name="delivery"
                          checked={delivery === m}
                          onChange={() => setDelivery(m)}
                        />
                        <span>
                          {m} delivery
                          <small>
                            {m === 'Standard' ? '5–7 business days' : '2–3 business days'}
                          </small>
                        </span>
                        <strong>
                          {m === 'Express' ? '+ ₹150' : shipping ? money(shipping) : 'FREE'}
                        </strong>
                      </label>
                    ))}
                  </div>
                  <div className="form-section">
                    <h2>04 / Payment</h2>
                    <p>Simulated options. No payment details will be collected.</p>
                    {['Cash on delivery', 'UPI', 'Credit / debit card'].map((m) => (
                      <label className="radio" key={m}>
                        <input
                          type="radio"
                          name="payment"
                          checked={payment === m}
                          onChange={() => setPayment(m)}
                        />
                        <span>{m}</span>
                        <strong>◇</strong>
                      </label>
                    ))}
                  </div>
                  <button type="submit" className="button red full">
                    PLACE DEMO ORDER <span>↗</span>
                  </button>
                  <p className="demo-note">NO MONEY WILL BE CHARGED. NOTHING WILL BE SHIPPED.</p>
                </form>
                <aside>
                  {summary}
                  <button className="text-link back-bag" onClick={() => go('bag')}>
                    ← RETURN TO BAG
                  </button>
                </aside>
              </div>
            ) : (
              <div className="empty">
                <h2>Your bag is waiting.</h2>
                <button className="button plum" onClick={() => openCollection()}>
                  EXPLORE THE EDIT ↗
                </button>
              </div>
            )}
          </section>
        )}
        {page === 'success' && (
          <section className="success">
            <Flower />
            <span className="eyebrow">DEMO ORDER COMPLETE</span>
            <h1>
              A lovely little
              <br />
              <em>thank you.</em>
            </h1>
            <p>
              Your simulated order <strong>#{order}</strong> is complete.
            </p>
            <p>No payment was collected and nothing will be shipped.</p>
            <button className="button plum" onClick={() => openCollection()}>
              BACK TO THE EDIT ↗
            </button>
          </section>
        )}
        {page === 'story' && (
          <section className="story-page">
            <div className="story-hero">
              <span className="eyebrow">A NOTE FROM US / 01</span>
              <h1>
                Prints that
                <br />
                <em>live with you.</em>
              </h1>
              <p>For all the beautifully ordinary moments.</p>
              <Flower />
            </div>
            <div className="container story-body">
              <img src="/malhar.png" alt="An Indian cotton outfit" />
              <div>
                <span className="eyebrow">THE NOORAA STORY</span>
                <h2>
                  Inspired by
                  <br />
                  <em>everyday joy.</em>
                </h2>
                <p>
                  NOORAA is a fictional womenswear concept inspired by the colours and craft of
                  Indian textiles. Easy silhouettes, expressive prints, and pieces that feel like
                  you.
                </p>
                <button className="button red" onClick={() => openCollection()}>
                  EXPLORE THE EDIT ↗
                </button>
              </div>
            </div>
          </section>
        )}
      </main>
      <footer className="footer">
        <div className="footer-main">
          <div>
            <span className="eyebrow">A LITTLE NOTE FROM US</span>
            <h2>
              Good things
              <br />
              <em>in your inbox.</em>
            </h2>
            <p>New prints, fresh stories, and a little everyday joy.</p>
          </div>
          <form
            className="newsletter"
            onSubmit={(e) => {
              e.preventDefault();
              setSubscribed(true);
            }}
          >
            <label htmlFor="newsletter">YOUR EMAIL ADDRESS</label>
            <div>
              <input id="newsletter" type="email" required placeholder="Your email address" />
              <button aria-label="Subscribe">↗</button>
            </div>
            <p>
              {subscribed
                ? 'Thank you! This is a demo subscription.'
                : 'A little love, never spam. Demo only.'}
            </p>
          </form>
          <Flower />
        </div>
        <div className="footer-bottom">
          <button className="footer-logo" onClick={() => go('home')}>
            nooraa<span>✳</span>
          </button>
          <span>© 2026 NOORAA. A FICTIONAL CONCEPT STORE.</span>
          <div>
            <button onClick={() => openCollection()}>SHOP</button>
            <button onClick={() => go('story')}>OUR STORY</button>
            <button onClick={() => setToast('This is a demo store. No message is sent.')}>
              CONTACT
            </button>
          </div>
        </div>
      </footer>
      {guide && (
        <div className="modal-backdrop" onClick={() => setGuide(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="size-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              aria-label="Close size guide"
              onClick={() => setGuide(false)}
            >
              ×
            </button>
            <span className="eyebrow">FIND YOUR PERFECT FIT</span>
            <h2 id="size-title">A little size guide.</h2>
            <p>Illustrative body measurements in inches.</p>
            <table>
              <thead>
                <tr>
                  <th>SIZE</th>
                  <th>BUST</th>
                  <th>WAIST</th>
                  <th>HIP</th>
                </tr>
              </thead>
              <tbody>
                {sizes.map((s, i) => (
                  <tr key={s}>
                    <td>{s}</td>
                    <td>{34 + 2 * i}</td>
                    <td>{28 + 2 * i}</td>
                    <td>{36 + 2 * i}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button className="button plum full" onClick={() => setGuide(false)}>
              GOT IT ↗
            </button>
          </div>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
