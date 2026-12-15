import { useState } from 'react';
import { FiMaximize2 } from 'react-icons/fi';
import ShopDialog from '../ShopDialog';
import cat from '../../assets/LogoComputerChip.png';
import { productFinish, steps } from './builderCatalog';
import '../../styles/components/AssemblyPreview.css';

const ARMADOR_PATH = '/armador/';

const imageFile = filename => ARMADOR_PATH + filename;

// El catálogo puede tener un recorte por modelo o solo la foto de su familia.
const modelPhotos = import.meta.glob('../../assets/armador/modelos/*/*.{webp,png}', {
  eager: true, import: 'default', query: '?url',
});
const publicPhotos = new Set(Object.keys(import.meta.glob('/public/armador/*.{webp,png}', {
  query: '?url',
})));

function productPhoto(family, product) {
  if (product?.id == null) return null;
  for (const extension of ['webp', 'png']) {
    const filename = product.id + '.' + extension;
    const model = modelPhotos[`../../assets/armador/modelos/${family}/${filename}`];
    if (model) return model;
    if (publicPhotos.has('/public/armador/' + filename)) return imageFile(filename);
  }
  return null;
}

// Reúne nombre, atributos y especificaciones para detectar variantes.
function productDescription(product) {
  const values = [
    product?.nombre,
    product?.descripcion,
    ...(Array.isArray(product?.atributos)
      ? product.atributos.flatMap(item => [
          item?.nombre,
          item?.valor,
        ])
      : []),
    ...(Array.isArray(product?.especificaciones)
      ? product.especificaciones.flatMap(item => [
          item?.titulo,
          item?.descripcion,
        ])
      : []),
  ];

  return values.filter(Boolean).join(' ').toLowerCase();
}

function hasRgb(product) {
  const description = productDescription(product)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (/\b(sin rgb|no rgb|sin iluminacion|sin luces|non rgb)\b/.test(description)) {
    return false;
  }

  return /\brgb\b|\bargb\b|iluminacion rgb|iluminacion led/.test(description);
}

function referencePhoto(family, product, finish, platform) {
  switch (family) {
    case 'motherboard':
      return imageFile(`motherboard-${finish}.png`);

    case 'procesador':
      return imageFile(
        platform === 'AMD'
          ? 'procesador_amd.webp'
          : 'procesador_intel.webp'
      );

    case 'ram':
      return imageFile(
        hasRgb(product) ? 'ram_rgb.webp' : 'ram_sin_rgb.webp'
      );

    case 'cooler':
      return imageFile(
        hasRgb(product) ? 'cooler_rgb.webp' : 'cooler_sin_rgb.webp'
      );

    case 'almacenamiento':
      return imageFile('disco.webp');

    case 'gpu':
      return imageFile('gpu.webp');

    case 'fuente':
      return imageFile('fuente.webp');

    case 'gabinete':
      return imageFile(`chasis-${finish}.webp`);

    default:
      return null;
  }
}

function PartImage({ family, product, finish, platform, className }) {
  const reference = referencePhoto(family, product, finish, platform);
  const model = productPhoto(family, product);
  const [failed, setFailed] = useState(null);
  const src = model && failed !== model ? model : reference;
  return <img className={className} src={src} alt=""
    onError={src === model ? () => setFailed(model) : undefined} />;
}

// Posiciones en el encuadre común de los dos chasis, en porcentajes.
const mounts = [
  ['motherboard', 8, 12, 57, 56],
  ['procesador', 31.3, 28.2, 10.4, 10],
  ['ram', 49, 17, 5.6, 29],
  ['almacenamiento', 16, 48.6, 22, 4.5],
  ['cooler', 25, 22, 23, 23],
  ['gpu', 5.5, 54.5, 74, 10],
  ['fuente', 6.6, 75, 28, 15],
];

function Scene({
  selection,
  platform,
  finish,
  last,
  spread = false,
  animatePaw = true,
}) {
  const caseFinish = productFinish(selection.gabinete) || finish;

  const target = mounts.find(([id]) => id === last?.family);
  const left = target ? target[1] + target[3] / 2 : 73;
  const top = target ? target[2] + target[4] / 2 : 82;

  const platformLogo = platform
    ? imageFile(platform === 'AMD' ? 'amd_logo.png' : 'intel_logo.png')
    : null;

  return (
    <div className="pc-scene" aria-hidden="true">
      <div className={'pc-stack' + (spread ? ' pc-stack--open' : '')}>
        <PartImage className="pc-shell" family="gabinete" product={selection.gabinete}
          finish={caseFinish} platform={platform} />

        {mounts.map(([id, x, y, w, h]) => {
          const product = selection[id];

          if (!product) return null;

          const tone = productFinish(product) || finish;

          return (
            <div
              className={'pc-mount pc-mount--' + id}
              key={id}
              style={{
                left: x + '%',
                top: y + '%',
                width: w + '%',
                height: h + '%',
              }}
            >
              <PartImage family={id} product={product} finish={tone} platform={platform} />
            </div>
          );
        })}

        {platformLogo && (
          <div
            className="pc-platform-logo"
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              zIndex: 3,
              padding: '6px 10px',
              borderRadius: '8px',
              background: 'rgba(255,255,255,.9)',
            }}
          >
            <img
              src={platformLogo}
              alt=""
              style={{
                display: 'block',
                width: '65px',
                maxHeight: '34px',
                objectFit: 'contain',
              }}
            />
          </div>
        )}

        {animatePaw && last && (
          <div
            className="pc-installer"
            key={last.seq}
            style={{
              left: left + '%',
              top: top + '%',
            }}
          >
            <img className="pc-installer__face" src={cat} alt="" />
            <img
              className="pc-paw"
              src={imageFile('patita.webp')}
              alt=""
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function AssemblyPreview({
  selection,
  platform,
  last,
  expanded,
  setExpanded,
}) {
  const [finish, setFinish] = useState('negro');
  const [spread, setSpread] = useState(false);

  const controls = (
    <fieldset className="pc-finishes">
      <legend>Acabado de referencia</legend>

      <div>
        {['negro', 'blanco'].map(tone => (
          <button
            type="button"
            key={tone}
            aria-pressed={tone === finish}
            onClick={() => setFinish(tone)}
          >
            <i
              className={'pc-swatch pc-swatch--' + tone}
              aria-hidden="true"
            />

            {tone === 'negro' ? 'Negro' : 'Blanco'}
          </button>
        ))}
      </div>
    </fieldset>
  );

  return (
    <section className="pc-studio" aria-label="Vista de tu armado">
      <header className="pc-studio__head">
        <h2>Tu armado</h2>

        <button
          className="pc-zoom"
          type="button"
          onClick={() => setExpanded(true)}
          aria-label="Ampliar armado"
        >
          <FiMaximize2 />
        </button>
      </header>

      <Scene
        selection={selection}
        platform={platform}
        finish={finish}
        last={last}
      />

      <div className="pc-studio__bar">
        {controls}
        <img src={cat} alt="" className="pc-studio__cat" />
      </div>

      {expanded && (
        <ShopDialog
          title="Tu armado"
          onDismiss={() => setExpanded(false)}
          className="build-view"
        >
          <Scene
            selection={selection}
            platform={platform}
            finish={finish}
            spread={spread}
            animatePaw={false}
          />

          <div className="pc-view-tools">
            {controls}

            <button
              className="build-text-button"
              type="button"
              aria-pressed={spread}
              disabled={!mounts.some(([id]) => selection[id])}
              onClick={() => setSpread(!spread)}
            >
              Separar piezas
            </button>
          </div>

          <p>
            Vista fotográfica de referencia. Si el producto indica su color,
            se respeta en el armado.
          </p>

          {Object.keys(selection).length > 0 && (
            <details className="pc-view-parts">
              <summary>Piezas elegidas</summary>

              <ul>
                {steps
                  .filter(step => selection[step.id])
                  .map(step => (
                    <li key={step.id}>
                      <strong>{step.label}</strong>
                      {' · '}
                      {selection[step.id].nombre}
                    </li>
                  ))}
              </ul>
            </details>
          )}
        </ShopDialog>
      )}
    </section>
  );
}