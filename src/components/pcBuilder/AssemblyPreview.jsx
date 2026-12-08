import { useLayoutEffect, useRef, useState } from 'react';
import { FiMaximize2, FiLayers } from 'react-icons/fi';
import ShopDialog from '../ShopDialog';
import { getFamiliaArmado } from '../UI/categoriasMeta';
import { assemblyLayers, SCENE_WIDTH, SCENE_HEIGHT } from './drawAssembly';
import '../../styles/components/AssemblyPreview.css';

function Layer({ family, powered }) {
  const canvasRef = useRef(null);
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const scale = canvas.width / SCENE_WIDTH;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
    ctx.lineJoin = 'round';
    assemblyLayers[family](ctx, powered);
  }, [family, powered]);

  return <canvas ref={canvasRef} width={SCENE_WIDTH * 2} height={SCENE_HEIGHT * 2}
    className="assembly__layer" aria-hidden="true" />;
}

function Scene({ groups, extras, exploded }) {
  return (
    <div className="assembly__stage" aria-hidden="true">
      <div className="assembly__drawing" data-exploded={exploded}>
        {Object.keys(assemblyLayers).map(family => {
          const products = groups.get(family);
          if (family === 'guide' ? groups.has('gabinete') : !products) return null;
          const signature = products?.map(product => product.id).join('-') || 'guide';
          return <div className="assembly__part" data-part={family} key={family}>
            <Layer family={family} powered={family === 'gabinete' && groups.has('fuente')} key={signature} />
          </div>;
        })}
      </div>
      {extras.length > 0 && <div className="assembly__extras">
        {extras.slice(-3).map(({ category, product }) => <img key={category.id + '-' + product.id}
          src={product.imagen} alt="" title={product.nombre} />)}
        {extras.length > 3 && <span>+{extras.length - 3}</span>}
      </div>}
    </div>
  );
}

export default function AssemblyPreview({ categorias, seleccion, ultimoCambio }) {
  const [exploded, setExploded] = useState(false);
  const [enlarged, setEnlarged] = useState(false);
  const groups = new Map();
  const entries = [];
  for (const category of categorias) {
    const product = seleccion[category.id];
    if (!product) continue;
    const family = getFamiliaArmado(category.nombre);
    entries.push({ category, product, family });
    if (family) {
      if (!groups.has(family)) groups.set(family, []);
      groups.get(family).push(product);
    }
  }
  const extras = entries.filter(entry => !entry.family);
  const hasParts = groups.size > 0;
  const showExploded = hasParts && exploded;
  const lastCategory = categorias.find(cat => cat.id === ultimoCambio?.categoriaId);
  const additional = ultimoCambio && !ultimoCambio.quitado && !getFamiliaArmado(lastCategory?.nombre);
  const caption = ultimoCambio?.quitado ? 'Quitaste del armado' : additional ? 'Selección adicional' : lastCategory?.nombre;
  const toggle = <button type="button" className="assembly__toggle"
    aria-pressed={showExploded} onClick={() => setExploded(!showExploded)} disabled={!hasParts}>
    <FiLayers aria-hidden="true" /> Despiece
  </button>;

  return (
    <section className="assembly" aria-label="Vista del armado">
      <button className="assembly__open" type="button" aria-label="Ampliar vista del armado" onClick={() => setEnlarged(true)}>
        <Scene groups={groups} extras={extras} exploded={showExploded} />
        <span className="assembly__expand"><FiMaximize2 aria-hidden="true" /></span>
      </button>
      <div className="assembly__controls">
        <h2>Tu armado</h2>
        <div className="assembly__caption" role="status" aria-atomic="true">
          {ultimoCambio ? <>
            <small>{caption}</small>
            <span title={ultimoCambio.nombre}>{ultimoCambio.nombre}</span>
          </> : <span>Elegí un componente para verlo en el armado.</span>}
        </div>
        {toggle}
      </div>
      {enlarged && <ShopDialog title="Vista del armado" className="assembly-dialog" onDismiss={() => setEnlarged(false)}>
        <Scene groups={groups} extras={extras} exploded={showExploded} />
        <div className="assembly-dialog__actions"><p>Ilustración por tipo de componente.</p>{toggle}</div>
        {entries.length > 0 && <ul className="assembly-dialog__list">
          {entries.map(({ category, product, family }) => <li key={category.id}>
            <img src={product.imagen} alt="" />
            <div><small>{category.nombre}{!family && ' · Adicional'}</small><strong>{product.nombre}</strong></div>
          </li>)}
        </ul>}
      </ShopDialog>}
    </section>
  );
}
