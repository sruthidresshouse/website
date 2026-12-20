'use client';
import { useState } from 'react';
import { askName, CATEGORIES, whatsapp } from '@/lib/shop';

export default function Order() {
  const [item, setItem] = useState(CATEGORIES[0]);
  const [size, setSize] = useState('L');
  // What the customer typed, or null while the message still follows their choices.
  const [typed, setTyped] = useState(null);
  const sizeText = !item.sizes.length ? '' : size === 'Free size' ? ' in free size' : ` in size ${size}`;
  const suggested = `Hi! I am looking for ${askName(item)}${sizeText}. Please share what is available.`;
  const message = typed ?? suggested;
  const choose = (c) => {
    setItem(c);
    if (c.sizes.length && !c.sizes.includes(size)) setSize(c.sizes.includes('L') ? 'L' : c.sizes[0]);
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
        <label className="label" htmlFor="order-message">Your message</label>
        <textarea id="order-message" className="bubble" rows={5} maxLength={1000} value={message} onChange={(e) => setTyped(e.target.value)} aria-describedby="order-message-help" />
        <p id="order-message-help">You can edit this or type your own message.</p>
        {typed !== null && typed !== suggested && <button type="button" className="reset" onClick={() => setTyped(null)}>Use the message from my choices</button>}
        <a className="btn" href={whatsapp(message)}>Send on WhatsApp</a>
        <p>Opens a chat on WhatsApp with this message filled in.</p>
      </div>
    </div></section>
  );
}
