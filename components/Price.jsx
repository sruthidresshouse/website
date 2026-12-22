import { discount, rupees } from '@/lib/shop';

// The selling price, with the MRP struck through and the percent off when there is a discount.
export default function Price({ p }) {
  const off = discount(p);
  return (
    <p className="price">
      <span>{rupees(p.price)}</span>
      {off > 0 && <>
        <s aria-label={`MRP ${rupees(p.mrp)}`}>{rupees(p.mrp)}</s>
        <span className="off">{off}% off</span>
      </>}
    </p>
  );
}
