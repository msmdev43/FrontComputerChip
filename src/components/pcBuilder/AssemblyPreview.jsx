import { useState } from 'react';
import { FiMaximize2 } from 'react-icons/fi';
import ShopDialog from '../ShopDialog';
import cat from '../../assets/LogoComputerChip.png';
import { productFinish, steps } from './builderCatalog';
import '../../styles/components/AssemblyPreview.css';

const path = '/armador/';
const modelPhotos = import.meta.glob('../../assets/armador/modelos/*/*.webp', {
  eager: true, import: 'default', query: '?url',
});
const modelPhoto = (family, product) =>
  product && modelPhotos[`../../assets/armador/modelos/${family}/${product.id}.webp`];
// Posiciones en el encuadre común de los dos chasis, en porcentajes.
const mounts = [
  ['motherboard', 8, 12, 57, 56], ['procesador', 31.3, 28.2, 10.4, 10],
  ['ram', 49, 17, 5.6, 29], ['almacenamiento', 16, 48.6, 22, 4.5],
  ['cooler', 25, 22, 23, 23], ['gpu', 5.5, 54.5, 74, 10], ['fuente', 6.6, 75, 28, 15],
];
const common = new Set(['procesador', 'almacenamiento']);

function Scene({ selection, finish, last, spread = false, animatePaw = true }) {
  const caseFinish = productFinish(selection.gabinete) || finish;
  const target = mounts.find(([id]) => id === last?.family);
  const left = target ? target[1] + target[3] / 2 : 73;
  const top = target ? target[2] + target[4] / 2 : 82;
  return <div className="pc-scene" aria-hidden="true">
    <div className={'pc-stack' + (spread ? ' pc-stack--open' : '')}>
      <img className="pc-shell" src={modelPhoto('gabinete', selection.gabinete) || path + 'chasis-' + caseFinish + '.webp'} alt="" />
      {mounts.map(([id, x, y, w, h]) => {
        const product = selection[id];
        if (!product) return null;
        const tone = productFinish(product) || finish;
        const file = common.has(id) ? id : id + '-' + tone;
        return <div className={'pc-mount pc-mount--' + id} key={id}
          style={{ left: x + '%', top: y + '%', width: w + '%', height: h + '%' }}>
          <img key={product.id} src={modelPhoto(id, product) || path + file + '.webp'} alt="" />
        </div>;
      })}
      {animatePaw && last && <div className="pc-installer" key={last.seq} style={{ left: left + '%', top: top + '%' }}>
        <img className="pc-installer__face" src={cat} alt="" />
        <img className="pc-paw" src={path + 'patita.webp'} alt="" />
      </div>}
    </div>
  </div>;
}

export default function AssemblyPreview({ selection, last, expanded, setExpanded }) {
  const [finish, setFinish] = useState('negro');
  const [spread, setSpread] = useState(false);
  const controls = <fieldset className="pc-finishes">
    <legend>Acabado de referencia</legend>
    <div>{['negro', 'blanco'].map(tone => <button type="button" key={tone}
      aria-pressed={tone === finish} onClick={() => setFinish(tone)}>
      <i className={'pc-swatch pc-swatch--' + tone} aria-hidden="true" />{tone === 'negro' ? 'Negro' : 'Blanco'}
    </button>)}</div>
  </fieldset>;
  return <section className="pc-studio" aria-label="Vista de tu armado">
    <header className="pc-studio__head"><h2>Tu armado</h2>
      <button className="pc-zoom" type="button" onClick={() => setExpanded(true)} aria-label="Ampliar armado"><FiMaximize2 /></button>
    </header>
    <Scene selection={selection} finish={finish} last={last} />
    <div className="pc-studio__bar">{controls}<img src={cat} alt="" className="pc-studio__cat" /></div>
    {expanded && <ShopDialog title="Tu armado" onDismiss={() => setExpanded(false)} className="build-view">
      <Scene selection={selection} finish={finish} spread={spread} animatePaw={false} />
      <div className="pc-view-tools">{controls}<button className="build-text-button" type="button"
        aria-pressed={spread} disabled={!mounts.some(([id]) => selection[id])}
        onClick={() => setSpread(!spread)}>Separar piezas</button></div>
      <p>Vista fotográfica de referencia. Si el producto indica su color, se respeta en el armado.</p>
      {Object.keys(selection).length > 0 && <details className="pc-view-parts"><summary>Piezas elegidas</summary>
        <ul>{steps.filter(step => selection[step.id]).map(step =>
          <li key={step.id}><strong>{step.label}</strong> · {selection[step.id].nombre}</li>
        )}</ul>
      </details>}
      <a href="/armador/fotografias.txt" target="_blank" rel="noreferrer">Créditos de las fotografías</a>
    </ShopDialog>}
  </section>;
}
