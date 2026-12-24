import './store.css';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { matchPath, useCart, usePath, useStore, useTheme } from '@profitstudio/online-store-engine/react';
import { About, Home } from './home.tsx';
import { CartPage, CheckoutPage, OrderPage } from './order.tsx';
import { Basket, Footer, Header, Plain, takeQuiet } from './parts.tsx';
import { Collection, Missing, ProductPage } from './shop.tsx';

const PLAIN = ['/delivery', '/returns', '/privacy', '/terms'], PAPER = [...PLAIN, '/cart', '/checkout', '/order'];

export default function App() {
  const path = usePath(), cart = useCart(), theme = useTheme(), { info } = useStore(), [basket, setBasket] = useState(false), added = useRef(cart.added);
  // Adding from a card only says so on its button; adding on a product page opens the basket.
  useEffect(() => { if (cart.added !== added.current) { added.current = cart.added; if (!takeQuiet()) setBasket(true); } }, [cart.added]);
  useEffect(() => { setBasket(false); }, [path]);
  const product = matchPath('/products/:slug', path), collection = matchPath('/collections/:slug', path), closed = info.acceptingOrders !== 'open';
  return <div className={['store', PAPER.includes(path) && 'paper', theme.fonts === 'Plain' && 'sans', theme.corners === 'Round' && 'round', theme.corners === 'Straight' && 'straight', closed && 'closed'].filter(Boolean).join(' ')} style={{ '--leaf': theme.accent } as CSSProperties}>
    {closed ? <p className="notice" role="status">{info.pauseMessage || 'We are not taking orders right now. Your basket keeps what you put in it.'}</p> : null}
    <Header onBag={() => setBasket(true)} />
    <main id="main" tabIndex={-1}>
      {path === '/' ? <Home /> : product ? <ProductPage slug={product.slug!} /> : collection ? <Collection key={collection.slug} slug={collection.slug!} /> : path === '/about' ? <About />
        : PLAIN.includes(path) ? <Plain key={path} id={path.slice(1)} /> : path === '/cart' ? <CartPage /> : path === '/checkout' ? <CheckoutPage /> : path === '/order' ? <OrderPage /> : <Missing />}
    </main>
    <Footer /><Basket open={basket} onClose={() => setBasket(false)} />
  </div>;
}
