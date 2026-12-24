import { Link, pictureProps, sectionProps, useHead, useSection, useStore, type Picture } from '@profitstudio/online-store-engine/react';
import { Card, RichText, Row, type LinkValue, type Rich } from './parts.tsx';

export function Home() {
  const { info, product } = useStore(), s = useSection<{ title: string; body?: string; products: string[] }>('lineup');
  useHead({ title: `${info.storeName}: ${s.title.charAt(0).toLowerCase()}${s.title.slice(1)}`, description: s.body ?? s.title, image: product(s.products[0] ?? '')?.media[0]?.url ?? null });
  return <><LineUp /><Light /><First /><Night /><Arrive /></>;
}
function LineUp() {
  const { product } = useStore(), s = useSection<{ title: string; body?: string; action?: LinkValue; products: string[] }>('lineup'), list = s.products.flatMap((x) => product(x) ?? []);
  return <section className="open" {...sectionProps('lineup')}>
    <div className="open-text"><h1>{s.title}</h1>{s.body ? <p>{s.body}</p> : null}{s.action ? <Link className="go" href={s.action.href}>{s.action.label ?? 'Shop all'}</Link> : null}</div>
    <Row products={list} eager />
  </section>;
}
function Light() {
  const { collection } = useStore(), s = useSection<{ title: string; places: { collection: string; title: string; note?: string; picture: Picture }[] }>('light');
  return <section className="light" {...sectionProps('light')}><h2>{s.title}</h2>
    <ul className={`places n${s.places.length}`}>{s.places.map((x) => { const n = collection(x.collection)?.products.length ?? 0; return <li key={x.collection}><Link href={`/collections/${x.collection}`}>
      <img {...pictureProps(x.picture, { sizes: '(max-width: 700px) 100vw, 34vw' })} /><span className="place"><b>{x.title}</b>{x.note ? <span>{x.note}</span> : null}{n ? <i>{n} {n === 1 ? 'plant' : 'plants'}</i> : null}</span></Link></li>; })}</ul></section>;
}
function First() {
  const { product } = useStore(), s = useSection<{ title: string; action?: LinkValue; products: string[] }>('first'), list = s.products.flatMap((x) => product(x) ?? []);
  if (!list.length) return null;
  return <section className="shelf" {...sectionProps('first')}><div className="hd"><h2>{s.title}</h2>{s.action ? <Link href={s.action.href}>{s.action.label ?? 'See all'}</Link> : null}</div><ul className="grid">{list.map((p) => <Card key={p.id} p={p} />)}</ul></section>;
}
function Night() {
  const s = useSection<{ title: string; body?: string; action?: LinkValue; picture?: Picture }>('night');
  return <section className="dark" {...sectionProps('night')}>{s.picture ? <img {...pictureProps(s.picture, { sizes: '(max-width: 860px) 100vw, 60vw' })} /> : null}<div><h2>{s.title}</h2>{s.body ? <p>{s.body}</p> : null}{s.action ? <Link className="go pale" href={s.action.href}>{s.action.label ?? 'See them'}</Link> : null}</div></section>;
}
function Arrive() {
  const s = useSection<{ title: string; body?: string; action?: LinkValue; left?: Picture; right?: Picture }>('arrive');
  return <section className="arrive" {...sectionProps('arrive')}><div><h2>{s.title}</h2>{s.body ? <p>{s.body}</p> : null}{s.action ? <Link className="more" href={s.action.href}>{s.action.label ?? 'Read more'}</Link> : null}</div>{s.left ? <img className="from-left" {...pictureProps(s.left, { sizes: '(max-width: 860px) 50vw, 32vw' })} /> : null}{s.right ? <img className="from-right" {...pictureProps(s.right, { sizes: '(max-width: 860px) 50vw, 34vw' })} /> : null}</section>;
}

export function About() {
  const { info } = useStore(), s = useSection<{ title: string; body: Rich; picture?: Picture }>('about');
  useHead({ title: `${s.title} | ${info.storeName}`, description: s.body?.[0]?.map((x) => x.text).join('') ?? s.title, image: s.picture?.url ?? null });
  return <article className="about" {...sectionProps('about')}>{s.picture ? <img {...pictureProps(s.picture, { sizes: '(max-width: 860px) 100vw, 50vw', eager: true })} /> : null}<div><h1>{s.title}</h1><div className="read"><RichText value={s.body ?? []} /></div><Link className="go" href="/collections/all">See all plants</Link></div></article>;
}
