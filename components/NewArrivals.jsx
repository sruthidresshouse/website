'use client';
import { useState } from 'react';
import Price from '@/components/Price';
import { CATEGORIES, rupees, whatsapp } from '@/lib/shop';

const STEP = 12;

export default function NewArrivals({ products }) {
  const [filter, setFilter] = useState('all');
  const [count, setCount] = useState(STEP);
  const used = CATEGORIES.filter((c) => products.some((p) => p.category === c.id));
  const matches = products.filter((p) => filter === 'all' || p.category === filter);
  const pick = (id) => { setFilter(id); setCount(STEP); };
  return (
    <section id="new" className="pad block arrivals"><div className="wrap stack">
      <h2>New arrivals</h2>
      {used.length > 1 && <div className="chips" role="group" aria-label="Show">
        {[{ id: 'all', label: 'All' }, ...used].map((c) => (
          <button key={c.id} type="button" className="chip" aria-pressed={filter === c.id} onClick={() => pick(c.id)}>{c.label}</button>
        ))}
      </div>}
      <div className="products">
        {matches.slice(0, count).map((p) => <Product key={p.id} p={p} />)}
      </div>
      {matches.length > count && <button type="button" className="chip more" onClick={() => setCount(count + STEP)}>Show more</button>}
    </div></section>
  );
}

function Product({ p }) {
  const message = `Hi! I want to order ${p.name}, ${rupees(p.price)}. Is it available?`;
  return (
    <article className={p.soldOut ? 'product gone' : 'product'}>
      <img src={p.photo} alt={p.name} loading="lazy" />
      <h3>{p.name}</h3>
      <Price p={p} />
      {p.sizes.length > 0 && <p className="sizes">{p.sizes.join(', ')}</p>}
      {p.soldOut
        ? <p className="sold">Sold out</p>
        : <a className="ask" href={whatsapp(message)} aria-label={`Order ${p.name} on WhatsApp`}>Order on WhatsApp</a>}
    </article>
  );
}
