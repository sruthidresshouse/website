'use client';
import { useEffect, useRef, useState } from 'react';
import { deleteProduct, saveProduct, signOut } from '@/app/admin/actions';
import { CATEGORIES, categoryLabel, rupees, SIZES } from '@/lib/shop';

// Phone photos are several MB. Shrink them here so uploads are quick.
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight));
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

export default function Manager({ products, storage }) {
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
      <div><h3>{p.name}</h3><p>{rupees(p.price)}</p><p>{tags.join(', ')}</p>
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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url); }, [photo]);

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
      <label>Price in rupees<input name="price" type="number" inputMode="numeric" min="1" max="1000000" step="1" required defaultValue={product?.price} /></label>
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
