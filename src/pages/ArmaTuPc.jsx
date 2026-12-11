import { useEffect, useState } from 'react';
import { FiArrowRight, FiChevronRight, FiMinus } from 'react-icons/fi';
import { BsGpuCard } from 'react-icons/bs';
import { LuCpu, LuCircuitBoard, LuMemoryStick, LuHardDrive, LuPlugZap, LuPcCase, LuFan } from 'react-icons/lu';
import { useCart } from '../context/CartContext';
import { featureFlags } from '../config/featureFlags';
import { categoriaService } from '../services/categoriaService';
import { getProductPricing } from '../utils/productUtils';
import AssemblyPreview from '../components/pcBuilder/AssemblyPreview';
import PartsPicker from '../components/pcBuilder/PartsPicker';
import { availableSteps, priceText } from '../components/pcBuilder/builderCatalog';
import CompatibilidadAlert from '../components/UI/CompatibilidadAlert';
import '../styles/armaTuPc.css';

const icons = { procesador: LuCpu, motherboard: LuCircuitBoard, ram: LuMemoryStick,
  almacenamiento: LuHardDrive, gpu: BsGpuCard, fuente: LuPlugZap, gabinete: LuPcCase, cooler: LuFan };

function Builder() {
  const { addManyToCart } = useCart();
  const [catalog, setCatalog] = useState({ status: 'loading', steps: [] });
  const [attempt, setAttempt] = useState(0);
  const [openStep, setOpenStep] = useState(null);
  const [selection, setSelection] = useState({});
  const [expanded, setExpanded] = useState(false);
  const [last, setLast] = useState(null);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    let active = true;
    categoriaService.getAll()
      .then(categories => { if (active) setCatalog({ status: 'ready', steps: availableSteps(categories) }); })
      .catch(() => { if (active) setCatalog({ status: 'error', steps: [] }); });
    return () => { active = false; };
  }, [attempt]);

  const chosen = Object.values(selection);
  const total = chosen.reduce((sum, product) => sum + getProductPricing(product).price, 0);
  function select(product) {
    const family = openStep?.id;
    if (!family) return;
    if (selection[family]?.id !== product.id) {
      // Un producto publicado en dos familias se cobra una sola vez.
      setSelection(previous => ({
        ...Object.fromEntries(Object.entries(previous).filter(([, item]) => item.id !== product.id)),
        [family]: product,
      }));
      setLast(previous => ({ family, seq: (previous?.seq ?? 0) + 1 }));
      setAnnouncement(product.nombre + ' agregado al armado.');
    }
    setOpenStep(null);
  }
  function remove(step) {
    setAnnouncement('Quitaste ' + selection[step.id].nombre + ' del armado.');
    setSelection(previous => {
      const next = { ...previous };
      delete next[step.id];
      return next;
    });
  }

  return <section className="build-page">
    <header className="build-heading">
      <h1>Armá tu PC</h1>
      <p>Elegí las piezas de tu equipo y mirá cómo queda el armado.</p>
    </header>
    <div className="build-layout">
      <AssemblyPreview selection={selection} last={last} expanded={expanded} setExpanded={setExpanded} />
      <section className="build-config" aria-label="Selección de componentes">
        <header className="build-config__head"><h2>Componentes</h2>
          <button className="build-mobile-view" type="button" onClick={() => setExpanded(true)}>Ver armado</button>
          {catalog.steps.length > 0 && <span>{chosen.length} de {catalog.steps.length}</span>}
        </header>
        {catalog.status === 'loading' && <p role="status">Cargando categorías…</p>}
        {catalog.status === 'error' && <div role="alert">No pudimos cargar las categorías.
          <button className="build-text-button" onClick={() => { setCatalog({ status:'loading', steps:[] }); setAttempt(n => n+1); }}>Reintentar</button>
        </div>}
        {catalog.status === 'ready' && !catalog.steps.length && <p>Todavía no hay categorías de componentes para armar un equipo.</p>}
        <ol className="build-steps">
          {catalog.steps.map(step => {
            const Icon = icons[step.id];
            const product = selection[step.id];
            return <li key={step.id} className={product ? 'is-chosen' : ''}>
              <button className="build-step" type="button" onClick={() => setOpenStep(step)}
                aria-label={step.label + (product ? ', cambiar ' + product.nombre : ', elegir componente')}>
                <span className="build-step__icon"><Icon aria-hidden="true" /></span>
                <span className="build-step__name"><strong>{step.label}</strong>
                  {product && <small>{product.nombre}</small>}</span>
                {product ? <span className="build-step__price">{priceText(getProductPricing(product).price)}</span> : <FiChevronRight className="build-step__chevron" aria-hidden="true" />}
              </button>
              {product && <button className="build-remove" aria-label={'Quitar ' + product.nombre}
                type="button" onClick={() => remove(step)}><FiMinus aria-hidden="true" /></button>}
            </li>;
          })}
        </ol>
        <footer className="build-total"><div><span>Total del armado</span><strong>{priceText(total)}</strong></div>
          <button type="button" disabled={!chosen.length} onClick={() => addManyToCart(chosen)}>
            Agregar al carrito <FiArrowRight aria-hidden="true" />
          </button>
        </footer>
      </section>
    </div>
    <div className="build-sr" role="status" aria-atomic="true">{announcement}</div>
    {chosen.length >= 2 && <details className="build-compat">
      <summary>Comparar atributos de las piezas</summary>
      <CompatibilidadAlert products={chosen} />
    </details>}
    {openStep && <PartsPicker key={openStep.id} step={openStep} selected={selection[openStep.id]}
      onSelect={select} onClose={() => setOpenStep(null)} />}
  </section>;
}

export default function ArmaTuPc() {
  return featureFlags.pcBuilder ? <Builder /> : <section className="build-page"><h1>Armá tu PC</h1><p>Próximamente</p></section>;
}
