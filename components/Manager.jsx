'use client';
import { useEffect, useRef, useState } from 'react';
import { deleteProduct, deleteReview, saveProduct, saveReview, signOut } from '@/app/admin/actions';
import Price from '@/components/Price';
import { CATEGORIES, categoryLabel, discount, SIZES } from '@/lib/shop';

// Phone photos are several MB. Shrink them here so uploads are quick.
async function shrink(file, longest = 1200) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, longest / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * k);
    canvas.height = Math.round(img.naturalHeight * k);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('empty'))), 'image/jpeg', 0.82));
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function Manager({ products, reviews, storage }) {
  const [editing, setEditing] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const [notice, setNotice] = useState('');
  const top = useRef(null);
  const open = (p) => { setEditing(p); setFormKey((k) => k + 1); setNotice(''); top.current?.scrollIntoView(); };
  const done = (text) => { setEditing(null); setFormKey((k) => k + 1); setNotice(text); top.current?.scrollIntoView(); };
  return (
    <main className="pad admin"><div className="wrap">
      <div className="bar admin-bar">
        <h1>Shop admin</h1>
        <div className="admin-links"><a href="/">View website</a>
          <form action={signOut}><button className="plain">Sign out</button></form></div>
      </div>
      <div className="desk" ref={top}>
        <section aria-labelledby="form-title">
          <h2 id="form-title">{editing ? 'Edit product' : 'Add a product'}</h2>
          <p role="status" className={notice ? 'notice' : undefined}>{notice}</p>
          <ProductForm key={formKey} product={editing} onDone={done} onCancel={() => open(null)} />
        </section>
        <section aria-labelledby="list-title">
          <h2 id="list-title">Products ({products.length})</h2>
          {products.length === 0 && <p>No products yet. The first one you add shows on the website straight away.</p>}
          {storage && <Storage {...storage} />}
          <ul className="list">{products.map((p) => <Row key={p.id} p={p} onEdit={() => open(p)} onDone={done} />)}</ul>
        </section>
      </div>
      <Reviews reviews={reviews} />
    </div></main>
  );
}

function Storage({ percent, text }) {
  const full = percent >= 80;
  return (
    <div className={full ? 'storage full' : 'storage'}>
      <p id="storage-label">Storage used: {text}</p>
      <meter aria-labelledby="storage-label" min="0" max="100" value={Math.min(100, percent)}>{Math.round(percent)}%</meter>
      {full && <p>Storage is {Math.floor(percent)}% full. Delete old products to make room.</p>}
    </div>
  );
}

function Row({ p, onEdit, onDone }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const remove = async () => {
    if (!window.confirm(`Delete “${p.name}”? This cannot be undone.`)) return;
    setBusy(true);
    try {
      const r = await deleteProduct(p.id);
      if (r.error) setError(r.error); else onDone(`Deleted ${p.name}.`);
    } catch { setError('Could not delete it. Check your connection and try again.'); }
    setBusy(false);
  };
  const tags = [categoryLabel(p.category), p.soldOut && 'Sold out', p.hidden && 'Hidden'].filter(Boolean);
  return (
    <li>
      <img src={p.photo} alt="" loading="lazy" />
      <div><h3>{p.name}</h3><Price p={p} /><p>{tags.join(', ')}</p>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row-actions">
          <button className="plain" onClick={onEdit} aria-label={`Edit ${p.name}`}>Edit</button>
          <button className="plain" onClick={remove} disabled={busy} aria-label={`Delete ${p.name}`}>{busy ? 'Deleting…' : 'Delete'}</button>
        </div></div>
    </li>
  );
}

function ProductForm({ product, onDone, onCancel }) {
  const [category, setCategory] = useState(product?.category ?? CATEGORIES[0].id);
  const [sizes, setSizes] = useState(product?.sizes ?? CATEGORIES[0].sizes);
  const [photo, setPhoto] = useState(null); // { blob, url }
  const [price, setPrice] = useState(product?.price ?? '');
  const [mrp, setMrp] = useState(product?.mrp ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url); }, [photo]);
  const off = discount({ price: Number(price), mrp: Number(mrp) });
  const mrpTooLow = mrp !== '' && price !== '' && Number(mrp) <= Number(price);

  const choosePhoto = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      const blob = await shrink(file);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch { setError('That photo could not be opened. Try a JPG or a screenshot of it.'); }
    setBusy(false);
  };
  const chooseCategory = (e) => {
    setCategory(e.target.value);
    if (!product) setSizes(CATEGORIES.find((c) => c.id === e.target.value).sizes);
  };
  const toggle = (s) => setSizes(sizes.includes(s) ? sizes.filter((x) => x !== s) : [...sizes, s]);

  const submit = async (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (photo) data.set('photo', photo.blob, 'photo.jpg');
    if (!product && !photo) { setError('Add a photo of the product.'); return; }
    setBusy(true);
    setError('');
    try {
      const r = await saveProduct(data);
      if (r.error) setError(r.error);
      else onDone(product ? 'Changes saved.' : data.get('hidden') ? 'Product saved. It is hidden from the website.' : 'Product added. It is on the website now.');
    } catch { setError('Could not save. Check your connection and try again.'); }
    setBusy(false);
  };

  const preview = photo?.url ?? product?.photo;
  return (
    <form onSubmit={submit} className="fields">
      <input type="hidden" name="id" value={product?.id ?? ''} />
      <label className="photo">
        {preview ? <img src={preview} alt="Product photo" /> : null}
        <span>{preview ? 'Change photo' : 'Add photo'}</span>
        <input type="file" accept="image/*" onChange={choosePhoto} />
      </label>
      <label>Name<input name="name" maxLength={80} required defaultValue={product?.name} /></label>
      <label>Category<select name="category" value={category} onChange={chooseCategory}>
        {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
      <div className="prices">
        <label><span>MRP in rupees <small>(optional)</small></span><input name="mrp" type="number" inputMode="numeric" min="1" max="1000000" step="1" value={mrp} onChange={(e) => setMrp(e.target.value)} aria-describedby="price-help" /></label>
        <label>Selling price<input name="price" type="number" inputMode="numeric" min="1" max="1000000" step="1" required value={price} onChange={(e) => setPrice(e.target.value)} aria-describedby="price-help" /></label>
      </div>
      <p id="price-help" className={mrpTooLow ? 'error' : 'help'} aria-live="polite">
        {mrpTooLow ? 'The MRP must be more than the selling price.'
          : off > 0 ? `The website shows ${off}% off.` : 'Fill in the MRP to show a discount.'}</p>
      <fieldset><legend>Sizes in stock</legend><div className="chips">
        {SIZES.map((s) => <label key={s} className="size"><input type="checkbox" name="sizes" value={s} checked={sizes.includes(s)} onChange={() => toggle(s)} /><span>{s}</span></label>)}
      </div></fieldset>
      <label className="check"><input type="checkbox" name="soldOut" defaultChecked={product?.soldOut} />Sold out</label>
      <label className="check"><input type="checkbox" name="hidden" defaultChecked={product?.hidden} />Hide from the website</label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="form-actions">
        <button className="btn" disabled={busy}>{busy ? 'Please wait…' : product ? 'Save changes' : 'Add product'}</button>
        {product && <button type="button" className="plain" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

function Reviews({ reviews }) {
  const [formKey, setFormKey] = useState(0);
  const [notice, setNotice] = useState('');
  const done = (text) => { setFormKey((k) => k + 1); setNotice(text); };
  return (
    <div className="desk reviews-desk">
      <section aria-labelledby="review-title">
        <h2 id="review-title">Add a customer review</h2>
        <p role="status" className={notice ? 'notice' : undefined}>{notice}</p>
        <ReviewForm key={formKey} onDone={done} />
      </section>
      <section aria-labelledby="reviews-title">
        <h2 id="reviews-title">Reviews ({reviews.length})</h2>
        {reviews.length === 0 && <p>No reviews yet. They show on the website under “What our customers say”.</p>}
        <ul className="list">{reviews.map((r) => <ReviewRow key={r.id} r={r} onDone={done} />)}</ul>
      </section>
    </div>
  );
}

function ReviewForm({ onDone }) {
  const [photo, setPhoto] = useState(null); // { blob, url }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url); }, [photo]);

  const choosePhoto = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setBusy(true);
    // Screenshots are tall, so keep more of them to leave the words readable.
    try {
      const blob = await shrink(file, 1600);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch { setError('That photo could not be opened. Try a JPG or a screenshot of it.'); }
    setBusy(false);
  };
  const submit = async (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (photo) data.set('photo', photo.blob, 'review.jpg');
    if (!photo && !String(data.get('body')).trim()) { setError('Add a screenshot or photo of the review, or type what the customer said.'); return; }
    setBusy(true);
    setError('');
    try {
      const r = await saveReview(data);
      if (r.error) setError(r.error); else onDone('Review added. It is on the website now.');
    } catch { setError('Could not save. Check your connection and try again.'); }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="fields">
      <label className="photo">
        {photo ? <img src={photo.url} alt="Review screenshot" /> : null}
        <span>{photo ? 'Change screenshot' : 'Add a screenshot or photo (optional)'}</span>
        <input type="file" accept="image/*" onChange={choosePhoto} />
      </label>
      <label><span>Customer name <small>(optional)</small></span><input name="name" maxLength={60} /></label>
      <label><span>What they said <small>(optional if you add a screenshot)</small></span><textarea name="body" maxLength={1000} rows={4} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="form-actions"><button className="btn" disabled={busy}>{busy ? 'Please wait…' : 'Add review'}</button></div>
    </form>
  );
}

function ReviewRow({ r, onDone }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const who = r.name || 'this review';
  const remove = async () => {
    if (!window.confirm(`Delete ${r.name ? `the review from ${r.name}` : 'this review'}? This cannot be undone.`)) return;
    setBusy(true);
    try {
      const res = await deleteReview(r.id);
      if (res.error) setError(res.error); else onDone('Review deleted.');
    } catch { setError('Could not delete it. Check your connection and try again.'); }
    setBusy(false);
  };
  return (
    <li>
      {r.photo && <img src={r.photo} alt="" loading="lazy" />}
      <div><h3>{r.name || 'Customer'}</h3>{r.body && <p className="clip">{r.body}</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row-actions">
          <button className="plain" onClick={remove} disabled={busy} aria-label={`Delete ${who}`}>{busy ? 'Deleting…' : 'Delete'}</button>
        </div></div>
    </li>
  );
}
