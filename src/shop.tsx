// Collections and products.
import { useState } from 'react';
import { Link, canBuy, pictureProps, productJsonLd, useCart, useHead, useSection, useStore, useVariant } from '@profitstudio/online-store-engine/react';
import type { Product } from '@profitstudio/online-store-engine';
import { Card, Price, Row, Stick, cutOut, firstOf, heightOf, isNight, round, shape, soldOut, text, usePassed, vars } from './parts.tsx';

const top = (p: Product) => Math.max(0, ...p.variants.map((v) => heightOf(v) ?? 0));

export function Collection({ slug }: { slug: string }) {
  const { collection, collections, info, settled } = useStore(), found = collection(slug), [sort, setSort] = useState(''), [real, setReal] = useState(false);
  useHead({ title: found ? `${found.collection.title} | ${info.storeName}` : 'Not found', description: found?.collection.description ?? null, noindex: !found, image: found?.products[0]?.media[0]?.url ?? null });
  if (!found) return <Missing waiting={!settled} />;
  const by: Record<string, (p: Product) => number> = { low: (p) => firstOf(p)?.price ?? 0, high: (p) => -(firstOf(p)?.price ?? 0), small: top, tall: (p) => -top(p) };
  const n = found.products.length, list = by[sort] ? [...found.products].sort((a, b) => by[sort]!(a) - by[sort]!(b)) : found.products, max = Math.max(...list.map(top)), measured = list.filter((p) => cutOut(p) && top(p)).length > 1;
  return <section className="shop"><div className="shop-top"><h1>{found.collection.title}</h1>{found.collection.description ? <p>{found.collection.description}</p> : null}</div>
    <div className="tools"><nav aria-label="Collections">{collections.map((c) => <Link key={c.slug} href={`/collections/${c.slug}`} aria-current={c.slug === slug ? 'page' : undefined}>{c.title}</Link>)}</nav>
      <div>{measured ? <label className="switch"><input type="checkbox" role="switch" checked={real} onChange={(e) => setReal(e.target.checked)} /><span>True height</span></label> : null}
        {n > 2 ? <label className="sort"><span className="sr">Sort by</span><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="">Our order</option><option value="small">Smallest first</option><option value="tall">Tallest first</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option></select></label> : null}</div></div>
    {n ? <ul className={`grid${real ? ' real' : ''}`}>{list.map((p, i) => <Card key={p.id} p={p} {...(max ? { cm: max } : {})} eager={i < 4} />)}</ul>
      : <div className="empty"><p>Nothing grows here yet.</p><Link className="go" href="/">Back to the start</Link></div>}</section>;
}

export function ProductPage({ slug }: { slug: string }) {
  const { product, settled } = useStore(), p = product(slug);
  return p ? <Detail key={p.id} p={p} /> : <Missing waiting={!settled} />;
}
const LEFT = { in_stock: 'In stock', low_stock: 'Only a few left', sold_out: 'Sold out' };
const ICON = {
  light: <><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" /></>,
  water: <path d="M12 3c3.6 4.3 6 7.4 6 10.6A6 6 0 0 1 6 13.6C6 10.4 8.4 7.3 12 3Z" />,
  pets: <><ellipse cx="7" cy="8.6" rx="1.9" ry="2.6" /><ellipse cx="17" cy="8.6" rx="1.9" ry="2.6" /><ellipse cx="12" cy="6.3" rx="1.9" ry="2.7" /><path d="M12 11.5c3 0 5.3 2.9 5.3 5.2 0 1.9-1.5 2.8-3 2.5-1.6-.3-3-.3-4.6 0-1.5.3-3-.6-3-2.5 0-2.3 2.3-5.2 5.3-5.2Z" /></>,
  pot: <path d="M5 6h14M6.3 6l1.3 12.2A2 2 0 0 0 9.6 20h4.8a2 2 0 0 0 2-1.8L17.7 6" />,
};
function Detail({ p }: { p: Product }) {
  const { info, products, money } = useStore(), cart = useCart(), promises = useSection<{ delivery?: string; returns?: string }>('promises'), choice = useVariant(p, { preselect: p.options.map((o) => o.name) }), [button, passed] = usePassed<HTMLDivElement>();
  useHead({ title: p.seo.title ?? `${p.title} | ${info.storeName}`, description: p.seo.description ?? p.description, image: p.media[0]?.url ?? null, jsonLd: productJsonLd(p, { url: `/products/${p.slug}`, currency: info.currency!, brand: info.storeName }) });
  const open = info.acceptingOrders === 'open', v = choice.variant, gone = soldOut(p), buyable = open && Boolean(v && canBuy(v)), add = () => { if (v && canBuy(v)) cart.add(v.id); };
  const words = !open ? 'Orders are paused' : gone ? 'Sold out' : v && !canBuy(v) ? 'This one is sold out' : 'Add to basket';
  const cut = cutOut(p, choice.selection), cm = heightOf(v) ?? heightOf(p.variants[0]), tall = top(p), night = isNight(p);
  // The picture made for the grid shows the same plant as the cut-out, so it is left out when the cut-out stands here.
  const [first, ...others] = choice.media, shots = (cut || !first ? choice.media.slice(1) : others).filter((m) => m.url !== first?.url);
  const facts = [['light', 'Light', text(p.attributes.light)], ['water', 'Water', text(p.attributes.water)], ['pets', 'Pets', text(p.attributes.pets)], ['pot', 'Pot', text(p.attributes.pot)]].filter((f): f is [keyof typeof ICON, string, string] => Boolean(f[2]));
  const mine = new Set(p.collections.filter((c) => c.slug !== 'all').map((c) => c.slug)), near = (x: Product) => Number(x.collections.some((c) => mine.has(c.slug)));
  const pool = products.filter((x) => x.id !== p.id && !soldOut(x)).sort((a, b) => near(b) - near(a)), beside = cut && tall ? [p, ...pool.filter((x) => cutOut(x) && top(x)).slice(0, 5)].sort((a, b) => top(b) - top(a)) : [], related = pool.slice(0, 4);
  return <>
    <article className={`product${night ? ' night' : ''}`}>
      <div className="show">
        <div className={`stage${cut ? '' : ' full'}`} style={cut && cm && tall ? vars({ '--tall': tall, '--cm': cm, '--wide': Math.round(tall * shape(cut)) }) : undefined}>
          {cut ? <>{tall ? <Stick tall={tall} /> : null}<img key={cut.url} {...pictureProps({ ...cut, alt: `${p.title}${v?.options.length ? `, ${v.options.join(', ')}` : ''}` }, { sizes: '(max-width: 860px) 90vw, 50vw', eager: true })} /></> : first ? <img key={first.url} {...pictureProps(first, { sizes: '(max-width: 860px) 100vw, 60vw', eager: true })} /> : null}
        </div>
        {shots.length ? <div className={`shots n${shots.length % 2 ? 'odd' : 'even'}`}>{shots.map((s) => <img key={s.url} {...pictureProps(s, { sizes: '(max-width: 860px) 100vw, 30vw' })} />)}</div> : null}
      </div>
      <div className="buy"><div>
        <h1>{p.title}</h1>{text(p.attributes.latin) ? <p className="latin"><i lang="la">{text(p.attributes.latin)}</i></p> : p.subtitle ? <p className="latin">{p.subtitle}</p> : null}
        <p className="cost"><Price price={choice.price} compareAt={choice.compareAt} from={choice.varies} />{cm ? <span>{cm} cm tall, with its pot</span> : null}</p>
        {p.description ? <p className="about-it">{p.description}</p> : null}
        {p.options.map((o) => <fieldset key={o.name} className="opts"><legend>{o.name}</legend><div>{o.values.map((value) => { const state = choice.state(o.name, value), k = p.options.indexOf(o), high = p.options.length === 1 ? heightOf(p.variants.find((x) => x.options[k] === value)) : null, differs = new Set(p.variants.map(heightOf)).size > 1; return <label key={value} className={state}><input type="radio" name={o.name} value={value} checked={choice.selection[o.name] === value} disabled={state === 'missing'} onChange={() => choice.select(o.name, value)} /><span>{value}{state === 'sold_out' ? <span className="sr"> (sold out)</span> : null}{high && differs ? <small aria-hidden="true">{high} cm</small> : null}</span></label>; })}</div></fieldset>)}
        <div ref={button}><button type="button" className="go" disabled={!buyable} onClick={add}>{words}</button></div>
        <ul className="promises"><li className={v?.availability.status ?? ''}>{gone ? 'Sold out' : v ? LEFT[v.availability.status] : 'In stock'}</li>{promises.delivery ? <li><Link href="/delivery">{promises.delivery}</Link></li> : null}{promises.returns ? <li><Link href="/returns">{promises.returns}</Link></li> : null}</ul>
        {facts.length ? <dl className="facts">{facts.map(([k, label, x]) => <div key={k}><dt><svg viewBox="0 0 24 24" aria-hidden="true">{ICON[k]}</svg>{label}</dt><dd>{x}</dd></div>)}</dl> : null}
      </div></div>
    </article>
    {beside.length > 1 ? <section className="beside"><h2>Next to the others</h2><Row products={beside} here={p.slug} /></section>
      : related.length ? <section className="shelf"><div className="hd"><h2>Stands well beside it</h2></div><ul className="grid">{related.map((x) => <Card key={x.id} p={x} />)}</ul></section> : null}
    <div className={`bar${passed && buyable ? ' on' : ''}`} inert={!passed || !buyable}><span><b>{p.title}</b><span>{v?.options.length ? `${v.options.join(', ')}, ` : ''}<span className="price">{choice.price === null ? '' : round(money(choice.price))}</span></span></span><button type="button" className="go" onClick={add}>Add</button></div>
  </>;
}
export function Missing({ waiting = false }: { waiting?: boolean }) {
  useHead({ title: 'Page not found', noindex: true });
  return <section className="plain"><h1>{waiting ? 'One moment' : 'Nothing grows here'}</h1><div className="read">{waiting ? <p>Looking for it.</p> : <><p>This page has moved, or it never was.</p><p><Link className="go" href="/collections/all">See all plants</Link></p></>}</div></section>;
}
