'use client';
import { useState } from 'react';
import { askName, CATEGORIES, whatsapp } from '@/lib/shop';

export default function Order() {
  const [item, setItem] = useState(CATEGORIES[0]);
  const [size, setSize] = useState('L');
  const message = `Hi! I am looking for ${askName(item)}${item.sizes.length ? ` in size ${size}` : ''}. Please share what is available.`;
  const choose = (c) => {
    setItem(c);
    if (c.sizes.length && !c.sizes.includes(size)) setSize(c.sizes[0]);
  };
  return (
    <section id="order" className="pad block"><div className="wrap order">
      <div className="choices">
        <h2>Tell us what you want</h2>
        <div role="group" aria-labelledby="q-item"><p id="q-item" className="label">What are you looking for?</p>
          <div className="chips">{CATEGORIES.map((c) => (
            <button key={c.id} type="button" className="chip" aria-pressed={c === item} onClick={() => choose(c)}>{c.label}</button>
          ))}</div></div>
        {item.sizes.length > 0 && <div role="group" aria-labelledby="q-size"><p id="q-size" className="label">Your size</p>
          <div className="chips">{item.sizes.map((s) => (
            <button key={s} type="button" className="chip" aria-pressed={s === size} onClick={() => setSize(s)}>{s}</button>
          ))}</div></div>}
      </div>
      <div className="message">
        <p className="label">Your message</p>
        <p className="bubble" aria-live="polite">{message}</p>
        <a className="btn" href={whatsapp(message)}>Send on WhatsApp</a>
        <p>Opens a chat on WhatsApp. Your message is already filled in.</p>
      </div>
    </div></section>
  );
}
