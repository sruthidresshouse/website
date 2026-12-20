import '@fontsource-variable/bodoni-moda/opsz.css';
import '@fontsource-variable/bodoni-moda/opsz-italic.css';
import '@fontsource-variable/figtree/index.css';
import './globals.css';

export const metadata = {
  title: 'Sruthi Dress House, Coimbatore',
  description: 'Kurtis, sarees, feeding wear and nightwear from Saravanampatti, Coimbatore. Order on WhatsApp.',
};
export const viewport = { themeColor: '#5E0B22' };

export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
