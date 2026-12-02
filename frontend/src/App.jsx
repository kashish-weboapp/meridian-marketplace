import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Menu, Minus, Plus, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import { request } from './lib/api.js';

const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);
const initialUser = () => { try { return JSON.parse(localStorage.getItem('meridian-user')); } catch { return null; } };
const categories = ['All goods', 'Home', 'Accessories', 'Wellness', 'Stationery', 'Objects'];

function App() {
  const [user, setUser] = useState(initialUser);
  const [token, setToken] = useState(localStorage.getItem('meridian-token'));
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All goods');
  const [cart, setCart] = useState(() => { try { return JSON.parse(localStorage.getItem('meridian-cart')) || []; } catch { return []; } });
  const [panel, setPanel] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (category !== 'All goods') params.set('category', category);
      const data = await request(`/products?${params}`);
      setProducts(data.products || []);
    } catch (error) { setNotice(error.message); }
    finally { setLoading(false); }
  }, [query, category]);
  useEffect(() => { const timer = setTimeout(loadProducts, 250); return () => clearTimeout(timer); }, [loadProducts]);
  useEffect(() => { localStorage.setItem('meridian-cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 3500); return () => clearTimeout(timer); }, [notice]);

  const cartTotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const addToCart = (product) => { setCart((items) => { const found = items.find((item) => item._id === product._id); return found ? items.map((item) => item._id === product._id ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) } : item) : [...items, { _id: product._id, name: product.name, price: product.price, imageUrl: product.imageUrl, quantity: 1, stock: product.stock }]; }); setNotice('Added to your bag'); };
  const changeQuantity = (id, delta) => setCart((items) => items.map((item) => item._id === id ? { ...item, quantity: Math.max(0, Math.min(item.stock, item.quantity + delta)) } : item).filter((item) => item.quantity > 0));
  const signOut = () => { localStorage.removeItem('meridian-token'); localStorage.removeItem('meridian-user'); setToken(null); setUser(null); setPanel(''); setNotice('Signed out'); };
  const authenticate = (result) => { localStorage.setItem('meridian-token', result.token); localStorage.setItem('meridian-user', JSON.stringify(result.user)); setToken(result.token); setUser(result.user); setPanel(''); setNotice(`Welcome, ${result.user.name}`); };
  const showOrders = async () => { try { const data = await request('/orders/mine', { token }); setOrders(data.orders); setPanel('orders'); } catch (error) { setNotice(error.message); } };
  const checkout = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await request('/orders', { token, method: 'POST', body: JSON.stringify({ items: cart.map((item) => ({ productId: item._id, quantity: item.quantity })), shippingAddress: Object.fromEntries(['name', 'line1', 'city', 'postalCode', 'country'].map((key) => [key, form.get(key)])) }) });
      setCart([]); setPanel(''); setNotice('Order placed — thank you!');
    } catch (error) { setNotice(error.message); }
  };

  return <>
    <div className="announcement"><Sparkles size={13} /> A marketplace for independent makers <span>—</span> Thoughtfully found, made to last.</div>
    <header className="topbar"><a className="wordmark" href="#top" aria-label="Meridian Market home"><span className="brand-mark">m.</span> meridian<span className="wordmark-light">market</span></a><nav className="desktop-nav"><a href="#collection">Shop all</a><a href="#story">Our point of view</a><a href="#makers">For makers</a></nav><div className="header-actions"><button className="icon-button search-toggle" onClick={() => document.getElementById('search')?.focus()} aria-label="Search"><Search size={19} /></button><button className="text-action" onClick={() => user ? setPanel('account') : setPanel('auth')}>{user ? user.name.split(' ')[0] : 'Account'}</button><button className="bag-button" onClick={() => setPanel('cart')}><ShoppingBag size={18}/><span>Bag</span><b>{cartCount}</b></button></div></header>
    <main id="top">
      <section className="hero"><div className="hero-copy"><span className="eyebrow"><span className="eyebrow-dot"/> THE SLOW FINDS EDIT</span><h1>Good things,<br/><em>found here.</em></h1><p>Thoughtful objects from independent makers. Less noise, more meaning — and a little joy in the everyday.</p><a className="primary-button" href="#collection">Explore the collection <ArrowRight size={16}/></a><div className="hero-note"><span className="avatar-stack"><i>J</i><i>A</i><i>M</i></span><span>Loved by <strong>2,400+</strong> curious people</span></div></div><div className="hero-art"><div className="art-sun"/><div className="art-card"><div className="stilllife"><div className="vase vase-one"/><div className="vase vase-two"/><div className="book book-one"/><div className="book book-two"/><div className="branch"><i/><i/><i/><i/></div></div><div className="art-caption"><span>OBJECTS FOR SLOW LIVING</span><span>№ 01 / 04</span></div></div><div className="floating-label"><span className="label-star">✳</span><span>Made with<br/>intention</span></div><span className="art-index">EST. 2024&nbsp; · &nbsp;CURATED DAILY</span></div><div className="hero-bottom"><span>01 — 04</span><span className="hero-line"/><span>SCROLL TO DISCOVER <ArrowDown size={13}/></span></div></section>
      <section className="trust-strip"><div><span className="trust-icon">✳</span><strong>Made by real people</strong><small>Independent makers, always</small></div><div><span className="trust-icon">↗</span><strong>Considered by design</strong><small>Useful, beautiful, lasting</small></div><div><span className="trust-icon">♡</span><strong>Good from the ground up</strong><small>Small batches, less waste</small></div><div className="trust-aside">A little more <em>human.</em></div></section>
      <section className="collection section-wrap" id="collection"><div className="section-heading"><div><span className="eyebrow">A FEW THINGS WE LOVE</span><h2>The good stuff<span className="period">.</span></h2></div><a href="#collection" className="view-all">View all goods <ArrowUpRight size={16}/></a></div><div className="collection-tools"><div className="category-list">{categories.map((item) => <button key={item} className={category === item ? 'category active' : 'category'} onClick={() => setCategory(item)}>{item}</button>)}</div><label className="search-box"><Search size={16}/><input id="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find your next favourite"/><kbd>⌘ K</kbd></label></div>
        {loading ? <div className="empty-state">Finding good things…</div> : products.length ? <div className="product-grid">{products.map((product, index) => <article className="product-card" key={product._id}><button className="product-image" onClick={() => setPanel(`product:${product._id}`)} aria-label={`View ${product.name}`}><span className={`product-art art-${index % 6}`}>{product.imageUrl ? <img src={product.imageUrl} alt={product.name}/> : <span className="product-initial">{product.name.slice(0,1)}</span>}</span><span className="product-tag">{product.category}</span><span className="quick-view">Quick view <ArrowUpRight size={13}/></span></button><div className="product-meta"><div><h3>{product.name}</h3><span>by {product.seller?.name || 'Independent maker'}</span></div><strong>{money(product.price)}</strong></div><button className="add-button" disabled={product.stock < 1} onClick={() => addToCart(product)}>{product.stock < 1 ? 'Sold out' : 'Add to bag'} <Plus size={14}/></button></article>)}</div> : <div className="empty-state">No finds just yet. Try another category or search.</div>}
      </section>
      <section className="maker-banner" id="makers"><div className="maker-sun">✳</div><div><span className="eyebrow">A NOTE TO THE MAKERS</span><h2>Your work belongs<br/>in good company.</h2><p>We’re building a home for thoughtful work and the people behind it.</p><button className="light-button" onClick={() => setPanel('seller')}>Become a maker <ArrowRight size={15}/></button></div><div className="maker-decoration"><span>SMALL<br/>BATCH</span><span>BIG<br/>HEART</span><b>✳</b></div></section>
      <footer id="story"><div className="footer-top"><a className="wordmark" href="#top"><span className="brand-mark">m.</span> meridian<span className="wordmark-light">market</span></a><span>Independent things for considered living.</span><a href="#collection">Back to the good stuff ↑</a></div><div className="footer-bottom"><span>© 2026 Meridian Market</span><span>Made for the everyday, and everything in between.</span><span>Thoughtfully found. Made to last.</span></div></footer>
    </main>
    {notice && <div className="toast"><Check size={16}/>{notice}</div>}
    {panel && <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setPanel(''); }}><aside className="drawer" key={panel}><div className="drawer-head"><span>{panel === 'cart' ? 'Your bag' : panel === 'auth' ? 'Welcome in' : panel === 'checkout' ? 'Delivery details' : panel === 'orders' ? 'Your orders' : panel === 'seller' ? 'Join the makers' : panel === 'account' ? 'Your account' : 'A closer look'}</span><button className="icon-button" onClick={() => setPanel('')} aria-label="Close"><X size={20}/></button></div>
      {panel === 'cart' && <><div className="drawer-content">{cart.length ? cart.map((item) => <div className="cart-row" key={item._id}><div className="cart-thumb">{item.imageUrl ? <img src={item.imageUrl} alt=""/> : item.name.slice(0,1)}</div><div className="cart-info"><strong>{item.name}</strong><span>{money(item.price)}</span><div className="quantity"><button onClick={() => changeQuantity(item._id,-1)} aria-label="Decrease"><Minus size={13}/></button><span>{item.quantity}</span><button onClick={() => changeQuantity(item._id,1)} aria-label="Increase"><Plus size={13}/></button></div></div><strong>{money(item.price * item.quantity)}</strong></div>) : <div className="empty-state">Your bag is taking a little breather.</div>}</div><div className="drawer-bottom"><div className="total-line"><span>Subtotal</span><strong>{money(cartTotal)}</strong></div><small>Shipping and taxes calculated at checkout.</small><button className="primary-button full" disabled={!cart.length} onClick={() => token ? setPanel('checkout') : setPanel('auth')}>Continue to checkout <ArrowRight size={16}/></button></div></>}
      {panel === 'auth' && <AuthForm onDone={authenticate} onMessage={setNotice}/>}
      {panel === 'seller' && <div className="drawer-content seller-intro"><span className="seller-icon">✳</span><h2>Make something<br/><em>meaningful?</em></h2><p>Join our community of independent makers. Create a seller account, then add your first product from the seller studio.</p><button className="primary-button full" onClick={() => setPanel('auth:seller')}>Apply to sell <ArrowRight size={16}/></button><span className="fine-print">No listing fee to get started. Thoughtful work only.</span></div>}
      {panel.startsWith('auth:') && <AuthForm initialRole="seller" onDone={authenticate} onMessage={setNotice}/>}
      {panel === 'account' && <div className="drawer-content account-content"><div className="account-avatar">{user?.name?.slice(0,1)}</div><h2>Hello, {user?.name?.split(' ')[0]}.</h2><p>{user?.email}</p><span className="role-pill">{user?.role}</span><button className="secondary-button full" onClick={showOrders}>View order history</button>{user?.role !== 'customer' && <button className="secondary-button full" onClick={() => setPanel('studio')}>Open seller studio</button>}<button className="signout" onClick={signOut}>Sign out</button></div>}
      {panel === 'orders' && <div className="drawer-content">{orders.length ? orders.map((order) => <div className="order-row" key={order._id}><div><strong>Order {order._id.slice(-7).toUpperCase()}</strong><span>{new Date(order.createdAt).toLocaleDateString()} · {order.items.length} items</span></div><div><b>{money(order.total)}</b><span className="role-pill">{order.status}</span></div></div>) : <div className="empty-state">No orders yet. Your next favourite is waiting.</div>}</div>}
      {panel === 'checkout' && <form className="drawer-content form-stack" onSubmit={checkout}><p className="form-intro">Where should we send your good things?</p><label>Full name<input name="name" required autoComplete="name"/></label><label>Street address<input name="line1" required autoComplete="street-address"/></label><div className="form-row"><label>City<input name="city" required autoComplete="address-level2"/></label><label>Postal code<input name="postalCode" required autoComplete="postal-code"/></label></div><label>Country<input name="country" required autoComplete="country-name"/></label><div className="checkout-total"><span>Order total</span><strong>{money(cartTotal)}</strong></div><button className="primary-button full">Place order <ArrowRight size={16}/></button><small className="fine-print">Demo checkout — no payment is collected.</small></form>}
      {panel === 'studio' && <SellerStudio token={token} onMessage={setNotice} onCreated={() => { setPanel(''); loadProducts(); }}/ >}
      {panel.startsWith('product:') && <ProductDetail id={panel.split(':')[1]} onAdd={addToCart} onClose={() => setPanel('')} />}
      </aside></div>}
  </>;
}

function AuthForm({ onDone, onMessage, initialRole = 'customer' }) {
  const [mode, setMode] = useState('login'); const [role, setRole] = useState(initialRole); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (event) => { event.preventDefault(); setBusy(true); setError(''); const form = new FormData(event.currentTarget); const body = Object.fromEntries(form.entries()); try { const data = await request(`/auth/${mode === 'login' ? 'login' : 'register'}`, { method: 'POST', body: JSON.stringify(mode === 'register' ? { ...body, role } : body) }); onDone(data); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  return <form className="drawer-content form-stack" onSubmit={submit}><p className="form-intro">{mode === 'login' ? 'Sign in to find your good things.' : 'A little corner of the internet, made better.'}</p>{mode === 'register' && <><label>Your name<input name="name" required minLength="2" autoComplete="name"/></label><label>I’m here as<select value={role} onChange={(e) => setRole(e.target.value)}><option value="customer">A customer</option><option value="seller">A maker / seller</option></select></label></>}<label>Email address<input name="email" type="email" required autoComplete="email"/></label><label>Password<input name="password" type="password" required minLength={mode === 'register' ? 8 : undefined} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}/>{mode === 'register' && <small>At least 8 characters</small>}</label>{error && <div className="form-error">{error}</div>}<button className="primary-button full" disabled={busy}>{busy ? 'One moment…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={16}/></button><p className="switch-mode">{mode === 'login' ? 'New around here?' : 'Already have an account?'} <button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></p></form>;
}

function SellerStudio({ token, onMessage, onCreated }) {
  const [error, setError] = useState('');
  const submit = async (event) => { event.preventDefault(); setError(''); const body = Object.fromEntries(new FormData(event.currentTarget).entries()); try { await request('/products', { token, method: 'POST', body: JSON.stringify({ ...body, price: Number(body.price), stock: Number(body.stock) }) }); onMessage('Your product is live'); onCreated(); } catch (e) { setError(e.message); } };
  return <form className="drawer-content form-stack" onSubmit={submit}><p className="form-intro">Add a thoughtful find to the marketplace.</p><label>Product name<input name="name" required maxLength="120"/></label><label>Category<input name="category" required placeholder="Home, Accessories…"/></label><div className="form-row"><label>Price (USD)<input name="price" type="number" min="0" step="0.01" required/></label><label>Stock<input name="stock" type="number" min="0" step="1" required/></label></div><label>Image URL <span className="optional">(optional)</span><input name="imageUrl" type="url" placeholder="https://…"/></label><label>Story behind it<textarea name="description" required rows="4" maxLength="3000"/></label>{error && <div className="form-error">{error}</div>}<button className="primary-button full">Publish product <ArrowRight size={16}/></button></form>;
}

function ProductDetail({ id, onAdd, onClose }) {
  const [product, setProduct] = useState(null); const [error, setError] = useState('');
  useEffect(() => { request(`/products/${id}`).then((data) => setProduct(data.product)).catch((e) => setError(e.message)); }, [id]);
  if (error) return <div className="drawer-content empty-state">{error}</div>;
  if (!product) return <div className="drawer-content empty-state">Opening the good things…</div>;
  return <div className="drawer-content detail-content"><div className="detail-image">{product.imageUrl ? <img src={product.imageUrl} alt={product.name}/> : <span>{product.name.slice(0,1)}</span>}</div><span className="eyebrow">{product.category}</span><h2>{product.name}</h2><p className="detail-maker">Made by {product.seller?.name || 'an independent maker'}</p><p>{product.description}</p><div className="detail-buy"><strong>{money(product.price)}</strong><span>{product.stock} in stock</span></div><button className="primary-button full" disabled={!product.stock} onClick={() => { onAdd(product); onClose(); }}>Add to bag <Plus size={16}/></button></div>;
}

export default App;
