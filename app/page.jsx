import Order from '@/components/Order';
import NewArrivals from '@/components/NewArrivals';
import { hasDatabase, listProducts } from '@/lib/db';
import { askName, CATEGORIES, INSTAGRAM, PHONE, PHONE_LABEL, whatsapp } from '@/lib/shop';

// Saved changes in /admin show at once; this is only a safety net.
export const revalidate = 3600;

const RAIL = [
  ['kurti', 'Kurtis', 'kurtis'], ['saree', 'Sarees', 'sarees'], ['frock', 'Feeding frocks', 'feeding'],
  ['nighty', 'Nighties', 'nighties'], ['nightsuit', 'Night suits', 'nightsuits'],
];

const icon = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2,
  strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const PhoneIcon = () => (
  <svg {...icon}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
);
const InstagramIcon = () => (
  <svg {...icon}><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4.2" /><path d="M17.5 6.5h.01" /></svg>
);

async function products() {
  if (!hasDatabase()) return [];
  try {
    return await listProducts();
  } catch (e) {
    // Let a first deploy finish without a working database. On the live site an
    // error keeps the last good page instead of replacing it with an empty one.
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw e;
    console.error('Could not load products during the build:', e.message);
    return [];
  }
}

export default async function Home() {
  const items = await products();
  return (
    <>
      <header className="pad top"><div className="wrap bar">
        <img src="/logo.png" alt="Sruthi Dress House" className="logo" width="122" height="100" />
        <nav className="links" aria-label="Main">
          {items.length > 0 && <a href="#new">New arrivals</a>}
          <a href="#kurtis">Kurtis</a><a href="#sarees">Sarees</a><a href="#feeding-nighty">Feeding wear</a>
          <a href="#nightsuits">Night suits</a><a href="#visit">Visit</a>
        </nav>
        <a href="#order" className="btn small">Order now</a>
      </div></header>
      <main>
        <section className="pad hero"><div className="wrap hero-in">
          <h1>Quality you feel.<br /><em>Comfort you love.</em></h1>
          <div className="hero-side">
            <p>Kurtis, sarees, feeding wear and nightwear from Saravanampatti, Coimbatore. Pick what you like and order on WhatsApp.</p>
            <a href="#order" className="btn">Order on WhatsApp</a>
          </div>
        </div></section>

        <section className="rail" aria-label="Shop by type"><div className="rail-in">
          <div className="rod" aria-hidden="true" />
          <div className="wrap hang">
            {RAIL.map(([img, label, to]) => (
              <a key={img} href={'#' + to}><img src={`/rail/${img}.webp`} alt="" width="600" height="930" /><span>{label}</span></a>
            ))}
          </div>
        </div></section>

        <section className="pad offer"><div className="wrap split">
          <div className="offer-text">
            <h2>Buy three, get one free</h2>
            <p>On the feeding collection and on Avaasa kurtis from ₹499 to ₹999.</p>
          </div>
          <div className="four" aria-hidden="true">
            {['pay', 'pay', 'pay', 'free'].map((n, i) => <img key={i} src={`/rail/${n}.svg`} alt="" width="160" height="200" />)}
          </div>
        </div></section>

        {items.length > 0 && <NewArrivals products={items} />}

        <section className="pad block"><div className="wrap stack">
          <h2>Our collections</h2>
          <ul className="kinds">
            {CATEGORIES.map((c) => (
              <li key={c.id} id={c.id} className={c.wide ? 'wide' : undefined}><a href={whatsapp(`Hi, I want to see the ${askName(c)}`)} aria-label={`Ask about ${askName(c)} on WhatsApp`}>
                <img src={`/categories/${c.id}.jpg`} alt="" loading="lazy" /><span>{c.label}</span></a></li>
            ))}
          </ul>
        </div></section>

        <Order />
      </main>
      <footer id="visit" className="pad"><div className="wrap foot">
        <div><p className="name">Sruthi Dress House</p><p>Saravanampatti, Coimbatore</p></div>
        <div className="foot-links">
          <a href={`tel:+${PHONE}`}><PhoneIcon />{PHONE_LABEL}</a>
          <a href={`https://www.instagram.com/${INSTAGRAM}`}><InstagramIcon />@{INSTAGRAM}</a>
        </div>
      </div></footer>
    </>
  );
}
