import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, canBuy, navigate, optionMeta, pictureProps, sectionProps, useCart, useHead, usePath, useSection, useStore, type Picture } from '@profitstudio/online-store-engine/react';
import type { Product, Variant } from '@profitstudio/online-store-engine';

export type Rich = { text: string; bold?: boolean; italic?: boolean; href?: string }[][];
export const RichText = ({ value }: { value: Rich }) => <>{value.map((spans, i) => <p key={i}>{spans.map((s, k) => {
  let node: ReactNode = s.text; if (s.bold) node = <strong>{node}</strong>; if (s.italic) node = <em>{node}</em>;
  return s.href ? <Link key={k} href={s.href}>{node}</Link> : <span key={k}>{node}</span>;
})}</p>)}</>;
export interface LinkValue { href: string; label?: string }
export const vars = (o: Record<string, string | number>) => o as CSSProperties;
export const text = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);
export const picture = (v: unknown): Picture | null => (typeof v === 'object' && v !== null && typeof (v as Picture).url === 'string' ? (v as Picture) : null);

export const soldOut = (p: Product) => !p.variants.some(canBuy);
/** What a card shows and adds: the first choice that can be bought. */
export const firstOf = (p: Product): Variant | undefined => p.variants.find(canBuy) ?? p.variants[0];
export const isNight = (p: Product) => p.attributes.wall === 'Night';
/** The height of a plant with its pot, in centimetres. */
export const heightOf = (v: Variant | null | undefined): number | null => (typeof v?.attributes.height === 'number' ? v.attributes.height : null);
const tallest = (p: Product) => Math.max(0, ...p.variants.map((v) => heightOf(v) ?? 0));
/** The plant without its background: of the chosen pot, of the plant, or of the first pot that has one. */
export function cutOut(p: Product, chosen?: Record<string, string>): Picture | null {
  if (chosen) for (const o of p.options) if (o.values.some((x) => picture(optionMeta<{ stand: Picture }>(p, o.name, x).stand))) return picture(optionMeta<{ stand: Picture }>(p, o.name, chosen[o.name] ?? '').stand);
  return picture(p.attributes.stand) ?? p.options.flatMap((o) => o.values.map((x) => picture(optionMeta<{ stand: Picture }>(p, o.name, x).stand))).find(Boolean) ?? null;
}
/** The small picture of what was chosen: of that pot when it has its own. */
export const pictureOf = (p: Product, options: readonly string[]) => p.media.find((m) => m.option && options.includes(m.option.value)) ?? p.media[0];
/** Width divided by height of a picture. */
export const shape = (x: Picture) => (x.width && x.height ? x.width / x.height : 0.75);

/** €24 rather than €24.00 where there are no cents. The basket and the checkout keep them. */
export const round = (amount: string) => amount.replace(/[.,]0{2,3}(?=\D*$)/, '');
export function Price({ price, compareAt, from }: { price: number | null; compareAt?: number | null; from?: boolean }) {
  const { money } = useStore();
  return <span className="price">{from ? 'from ' : ''}{price === null ? '' : round(money(price))}{compareAt && price !== null && compareAt > price ? <> <s><span className="sr">instead of </span>{round(money(compareAt))}</s></> : null}</span>;
}
export const CardPrice = ({ p }: { p: Product }) => { const v = firstOf(p), low = Math.min(...p.variants.map((x) => x.price)); return v ? <Price price={low} compareAt={p.variants.length === 1 ? v.compareAt : null} from={p.variants.some((x) => x.price !== low)} /> : null; };
/** Tells whether the shopper has scrolled past an element. */
export function usePassed<T extends HTMLElement>() {
  const ref = useRef<T>(null), [passed, setPassed] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const o = new IntersectionObserver(([e]) => setPassed(!e!.isIntersecting && e!.boundingClientRect.top < 0)); o.observe(el); return () => o.disconnect(); }, []);
  return [ref, passed] as const;
}

/** The distance between two lines of a measuring stick for something this tall. */
export const stepOf = (tall: number) => (tall <= 24 ? 5 : tall <= 60 ? 10 : tall <= 110 ? 25 : 50);
/** The measuring stick. One centimetre is --u long. */
export function Stick({ tall }: { tall: number }) {
  const step = stepOf(tall), marks = Array.from({ length: Math.floor(tall / step) }, (_, i) => (i + 1) * step);
  return <span className="stick" aria-hidden="true">{marks.map((m, i) => <i key={m} style={vars({ '--at': m })}>{m}{i === marks.length - 1 ? ' cm' : ''}</i>)}</span>;
}
const CLOSE = 0.7;
/** Plants beside each other at their true height, each a link to its page. */
export function Row({ products, className = '', eager, here }: { products: Product[]; className?: string; eager?: boolean; here?: string }) {
  const list = products.flatMap((p) => { const cut = cutOut(p), cm = tallest(p); return cut && cm ? [{ p, cut, cm }] : []; });
  if (!list.length) return null;
  const tall = Math.max(...list.map((x) => x.cm)), total = list.reduce((sum, x) => sum + Math.max(x.cm * shape(x.cut) * CLOSE, tall * 0.17), 0);
  return <div className={`row ${className}`} style={vars({ '--tall': tall, '--total': Math.ceil(total) })}>
    <Stick tall={tall} />
    <ul tabIndex={-1}>{list.map(({ p, cut, cm }, i) => <li key={p.id} style={vars({ '--cm': cm, '--w': Math.round(shape(cut) * CLOSE * 1000) / 1000 })}>
      <Link href={`/products/${p.slug}`} aria-current={here === p.slug ? 'true' : undefined}>
        <img {...pictureProps({ ...cut, alt: '' }, { sizes: `(max-width: 860px) ${Math.round(((cm / tall) * 46 * shape(cut)))}vh, ${Math.max(8, Math.round((cm * shape(cut) * 100) / total))}vw`, eager: Boolean(eager) && i < 6 })} />
        <span className="tag"><b>{p.title}</b><span>{cm} cm</span></span></Link></li>)}</ul></div>;
}

let quiet = false;
/** True once after an add that should not open the basket. */
export const takeQuiet = () => { const was = quiet; quiet = false; return was; };
/** The small button on a card: adds one and says so. */
export function QuickAdd({ p, className = 'plus' }: { p: Product; className?: string }) {
  const cart = useCart(), { info } = useStore(), [done, setDone] = useState(false), v = p.variants.find(canBuy), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!v || info.acceptingOrders !== 'open') return null;
  return <><button type="button" className={`${className}${done ? ' done' : ''}`} aria-label={`Add ${p.title}${p.options.length ? `, ${v.options.join(', ')},` : ''} to basket`} onClick={() => { quiet = true; cart.add(v.id); setDone(true); clearTimeout(timer.current); timer.current = setTimeout(() => setDone(false), 1600); }}>{done ? 'Added' : 'Add'}</button><span className="sr" role="status">{done ? `${p.title} is in your basket` : ''}</span></>;
}
/** A plant standing on the shop's own wall. `cm`, when given, is the tallest plant around: everything is then drawn to that scale. */
export function Stand({ p, cm, eager, sizes }: { p: Product; cm?: number; eager?: boolean; sizes: string }) {
  const cut = cutOut(p), shot = p.media[0];
  if (!cut) return shot ? <img className="shot" {...pictureProps({ ...shot, alt: '' }, { sizes, eager: Boolean(eager) })} /> : null;
  const r = shape(cut), fit = Math.min(0.88, 0.84 / r), real = cm ? ((tallest(p) || cm) / cm) * 0.9 : fit;
  return <img className="cut" style={vars({ '--fit': `${Math.round(fit * 1000) / 10}%`, '--zoom': Math.round((real / fit) * 1000) / 1000 })} {...pictureProps({ ...cut, alt: '' }, { sizes, eager: Boolean(eager) })} />;
}
export function Card({ p, cm, eager, sizes = '(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw' }: { p: Product; cm?: number; eager?: boolean; sizes?: string }) {
  const gone = soldOut(p), size = tallest(p), latin = text(p.attributes.latin);
  return <li className={`card${isNight(p) ? ' night' : ''}`}>
    <Link href={`/products/${p.slug}`} className="figure" tabIndex={-1} aria-hidden="true"><Stand p={p} {...(cm ? { cm } : {})} eager={Boolean(eager)} sizes={sizes} /></Link>
    <div className="line"><Link href={`/products/${p.slug}`}><b>{p.title}</b><span>{latin ? <i lang="la">{latin}</i> : p.subtitle}</span><span><CardPrice p={p} />{size ? <span className="cm">{size} cm</span> : null}</span></Link>{gone ? <span className="gone">Sold out</span> : <QuickAdd p={p} />}</div></li>;
}

export function Header({ onBag }: { onBag: () => void }) {
  const { info, mode } = useStore(), cart = useCart(), path = usePath(), { links } = useSection<{ links: { href: string; label: string }[] }>('header'), n = cart.ready ? cart.count : 0;
  const menu = useRef<HTMLDialogElement>(null), close = () => menu.current?.close();
  useEffect(() => { menu.current?.close(); }, [path]);
  const items = links.map((l) => <Link key={l.href} href={l.href} aria-current={path === l.href ? 'page' : undefined} onClick={close}>{l.label}</Link>);
  return <>
    <a className="skip" href="#main">Skip to the page</a>
    <header className="top" {...sectionProps('header')}>
      <button type="button" className="burger" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>Menu</button>
      <Link href="/" className={`wm${info.storeName.length > 14 ? ' long' : info.storeName.length > 9 ? ' mid' : ''}`} aria-label={`${info.storeName}, home`}>{info.storeName}</Link>
      <nav aria-label="Main">{items}</nav>
      <div className="top-end">{mode === 'demo' ? <a className="owner" href="/admin/">Demo: owner’s side</a> : null}<Link className="top-about" href="/about">About</Link>
        <a className="basket" href="/cart" onClick={(e) => { if (path !== '/cart' && path !== '/checkout' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); onBag(); } }}>Basket <b key={n}>{n}<i className="sr"> {n === 1 ? 'item' : 'items'}</i></b></a></div>
    </header>
    <dialog ref={menu} className="menu" aria-label="Menu" onClick={(e) => { if (e.target === menu.current) close(); }}><div>
      <button type="button" className="close" onClick={close}>Close</button>
      <nav aria-label="Menu">{items}</nav>
      <p><Link href="/about" onClick={close}>About us</Link><Link href="/delivery" onClick={close}>Delivery</Link><Link href="/returns" onClick={close}>If something is wrong</Link>{mode === 'demo' ? <a href="/admin/">Demo: owner’s side</a> : null}</p>
    </div></dialog>
  </>;
}

export function Footer() {
  const { info, mode, collections } = useStore(), { line } = useSection<{ line?: string }>('footer');
  return <footer className="foot" {...sectionProps('footer')}>
    <p className="foot-line">{line ?? info.storeName}</p>
    <div className="foot-in">
      <nav aria-label="Plants"><b>Plants</b>{collections.slice(0, 7).map((c) => <Link key={c.slug} href={`/collections/${c.slug}`}>{c.title}</Link>)}</nav>
      <nav aria-label="Help"><b>Help</b><Link href="/delivery">Delivery</Link><Link href="/returns">If something is wrong</Link><Link href="/about">About us</Link></nav>
      <address><b>Say hello</b>{info.contactEmail ? <a href={`mailto:${info.contactEmail}`}>{info.contactEmail}</a> : null}{info.contactPhone ? <a href={`tel:${info.contactPhone}`}>{info.contactPhone}</a> : null}{info.pickup?.address ? <span>{[info.pickup.name, info.pickup.address].filter(Boolean).join(', ')}</span> : null}</address>
    </div>
    <p className="legal"><span>{info.storeName}</span><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>{mode === 'demo' ? <span>This is a demo shop. The brand is made up and nothing is for sale.</span> : null}</p>
  </footer>;
}
export function Plain({ id }: { id: string }) {
  const { info } = useStore(), s = useSection<{ title: string; body: Rich }>(id);
  useHead({ title: `${s.title} | ${info.storeName}`, description: s.body?.[1]?.map((x) => x.text).join('') ?? s.title });
  return <article className="plain" {...sectionProps(id)}><h1>{s.title}</h1><div className="read"><RichText value={s.body ?? []} /></div></article>;
}

export function Lines({ onLeave }: { onLeave?: () => void }) {
  const cart = useCart(), { money } = useStore();
  return <ul className="lines">{cart.lines.map((l) => { const shot = pictureOf(l.product, l.variant.options), name = l.product.title; return <li key={l.variantId}>
    {shot ? <Link className="thumb" href={`/products/${l.product.slug}`} onClick={onLeave} tabIndex={-1} aria-hidden="true"><img {...pictureProps({ ...shot, alt: '' }, { sizes: '120px' })} loading="eager" /></Link> : <span />}
    <div><p className="name"><Link href={`/products/${l.product.slug}`} onClick={onLeave}>{name}</Link><span className="price">{money(l.amount)}</span></p>{l.variant.options.length ? <p className="opt">{l.variant.options.join(', ')}</p> : null}
      <p className="do"><span className="count"><button type="button" aria-label={`One less ${name}`} onClick={() => cart.setQuantity(l.variantId, l.quantity - 1)}>−</button><output aria-label="Quantity">{l.quantity}</output><button type="button" aria-label={`One more ${name}`} disabled={l.quantity >= l.max} onClick={() => cart.setQuantity(l.variantId, l.quantity + 1)}>+</button></span><button type="button" className="quiet" onClick={() => cart.remove(l.variantId)}>Remove<span className="sr"> {name}</span></button></p>
      {l.problem ? <p className="wrong">{l.problem === 'sold_out' ? 'Sold out since you added it. Remove it to go on.' : `Only ${l.max} left. Lower the number to go on.`}</p> : null}</div></li>; })}</ul>;
}
/** The lowest subtotal from which some delivery is free everywhere the shop sends to. */
function useFreeFrom(): number | null {
  const { info } = useStore(), zones = info.shipping.map((z) => Math.min(...z.rates.map((r) => (r.amount === 0 ? 0 : r.freeOver ?? Infinity))));
  return zones.length && zones.every(Number.isFinite) ? Math.max(...zones) : null;
}
export function Sum({ children }: { children: ReactNode }) {
  const cart = useCart(), { money, info } = useStore(), free = useFreeFrom(), left = free === null ? 0 : free - cart.subtotal;
  return <div className="sum">
    {free ? <div className="free"><p>{left > 0 ? <><span className="price">{round(money(left))}</span> more and delivery is free</> : 'Delivery is free'}</p><i style={vars({ '--full': Math.min(1, cart.subtotal / free) })} /></div> : null}
    <p className="tot"><span>Subtotal</span><span className="price">{money(cart.subtotal)}</span></p>
    <p className="fine">{info.tax.enabled && info.tax.pricesIncludeTax ? `${info.tax.label} is included. ` : ''}{free === 0 ? 'Delivery is free.' : left > 0 || free === null ? 'Delivery is added at the checkout.' : ''}</p>{children}</div>;
}
export function Basket({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), cart = useCart(), { info } = useStore(), blocked = cart.lines.some((l) => l.problem) || info.acceptingOrders !== 'open';
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return <dialog ref={ref} className="drawer" aria-labelledby="basket-title" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}><div>
    <div className="drawer-top"><h2 id="basket-title">{cart.count ? 'Your basket' : 'Your basket is empty'}</h2><button type="button" className="close" onClick={onClose}>Close</button></div>
    {cart.count ? <><div className="drawer-mid"><Lines onLeave={onClose} /></div><Sum><button type="button" className="go" disabled={blocked} onClick={() => { onClose(); navigate('/checkout'); }}>Go to checkout</button></Sum></>
      : <div className="empty"><p>Your shelf is still free.</p><Link className="go" href="/collections/all" onClick={onClose}>See all plants</Link></div>}
  </div></dialog>;
}
