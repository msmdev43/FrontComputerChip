import { useEffect, useRef, useState } from 'react';
import { productImagesService } from '../../services/productImagesService';
import { productImagesEnabled } from '../../services/checkoutService';
import '../../styles/admin/ProductImages.css';
import { apiError } from '../../utils/apiError';
import { FiImage, FiUploadCloud, FiX, FiChevronLeft, FiChevronRight, FiTrash2, FiCheck } from 'react-icons/fi';

export default function ProductImagesDialog({ product, onClose }) {
  const dialog = useRef(null);
  const [images, setImages] = useState([]);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(productImagesEnabled);
  const pending = useRef(false);
  const previews = useRef([]);
  const endpoint = `/Productos/${product.id}/imagenes`;
  useEffect(() => {
    const element = dialog.current;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; element.showModal();
    let active = true;
    const urls = previews.current;
    if (productImagesEnabled) {
      productImagesService.list(product.id).then(data => {
        if (active) { setImages(data); setLoaded(true); }
      }).catch(() => { if (active) setError('No pudimos cargar las imágenes. Cerrá y volvé a intentar.'); })
        .finally(() => { if (active) setBusy(false); });
    }
    return () => { active = false; element.close(); document.body.style.overflow = overflow; urls.forEach(url => URL.revokeObjectURL(url)); opener?.focus(); };
  }, [endpoint, product.id]);
  const select = event => {
    const files = [...event.target.files]; event.target.value = ''; setError('');
    if (images.length + files.length > 8) { setError('Podés cargar hasta 8 imágenes.'); return; }
    if (files.some(file => !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024 || file.size === 0)) { setError('Usá JPG, PNG o WebP de hasta 5 MB por imagen.'); return; }
    if (!files.length) return;
    setDirty(true);
    setImages(current => [...current, ...files.map(file => { const url = URL.createObjectURL(file); previews.current.push(url); return { localId: crypto.randomUUID(), file, url }; })]);
  };
  const move = (index, direction) => { setDirty(true); setImages(current => { const result = [...current]; [result[index], result[index + direction]] = [result[index + direction], result[index]]; return result; }); };
  const save = async () => {
    if (pending.current || !productImagesEnabled || !loaded) return;
    pending.current = true; setBusy(true); setError('');
    // Reemplazo atómico del conjunto: el servidor conserva IDs y aplica orden/eliminaciones.
    try { await productImagesService.replace(product.id, images); onClose(); }
    catch (err) { setError(apiError(err, 'No pudimos guardar las imágenes. Tu selección sigue disponible para reintentar.')); }
    finally { pending.current = false; setBusy(false); }
  };
  return <dialog ref={dialog} className="cc-images-dialog" aria-labelledby="cc-images-heading" aria-describedby="cc-images-description" onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    <header className="cc-images-header"><span className="cc-images-header-icon" aria-hidden="true"><FiImage /></span><div className="cc-images-heading"><small>CATÁLOGO / GALERÍA</small><h2 id="cc-images-heading">Imágenes del producto</h2><p>{product.nombre}</p></div><button className="cc-images-close" type="button" disabled={busy} onClick={onClose} aria-label="Cerrar galería"><FiX aria-hidden="true" /></button></header>
    <div className="cc-images-body" aria-busy={busy}>
    {!productImagesEnabled && <p className="cc-images-notice">Podés probar la selección, el orden y la imagen principal. La publicación estará disponible al habilitar la carga de imágenes. Las vistas previas se descartan al cerrar.</p>}
    {error && <p className="cc-images-error" role="alert">{error}</p>}
    <div className="cc-images-upload"><span className="cc-images-upload-icon" aria-hidden="true"><FiUploadCloud /></span><div><h3>Sumá todas las vistas del producto</h3><p>JPG, PNG o WebP · Hasta 5 MB por imagen</p></div><label className={`cc-images-picker ${busy || images.length >= 8 ? 'is-disabled' : ''}`}><FiImage aria-hidden="true" /> Elegir imágenes<input aria-label="Elegir imágenes" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy || images.length >= 8} onChange={select} /></label></div>
    <div className="cc-images-section-heading"><div><h3>Tu galería <span>{images.length}/8</span></h3><p id="cc-images-description">La primera imagen es la portada. Usá las flechas para cambiar el orden.</p></div></div>
    {busy && <p role="status">Procesando imágenes…</p>}
    {!images.length && !busy && <div className="cc-images-empty"><FiImage aria-hidden="true" /><h3>La galería está vacía</h3><p>Elegí una imagen para darle una portada a tu producto.</p></div>}
    <ol className="cc-images-grid">{images.map((image,index) => <li className={index === 0 ? 'is-cover' : ''} key={image.localId || image.id}><div className="cc-images-preview"><img src={image.url} alt={`Vista ${index + 1} de ${product.nombre}`} />{index === 0 && <span className="cc-images-cover-badge"><FiCheck aria-hidden="true" /> Portada</span>}{image.file && <span className="cc-images-new">Nueva</span>}</div><div className="cc-images-card-heading"><strong>{index === 0 ? 'Imagen principal' : `Imagen ${index + 1}`}</strong><small title={image.file?.name || image.nombre}>{image.file?.name || image.nombre || 'Imagen guardada'}</small></div><div className="cc-images-card-actions"><div><button type="button" disabled={busy || index === 0} onClick={() => move(index,-1)} aria-label={`Mover imagen ${index + 1} antes`} title="Mover antes"><FiChevronLeft aria-hidden="true" /></button><button type="button" disabled={busy || index === images.length-1} onClick={() => move(index,1)} aria-label={`Mover imagen ${index + 1} después`} title="Mover después"><FiChevronRight aria-hidden="true" /></button></div><button className="cc-images-remove" type="button" disabled={busy} onClick={() => { setDirty(true); setImages(current => current.filter((_,i) => i !== index)); }} aria-label={`Quitar imagen ${index + 1}`}><FiTrash2 aria-hidden="true" /> Quitar</button></div></li>)}</ol>
    </div>
    <footer className="cc-images-footer"><p role="status"><span className={dirty ? 'has-changes' : ''} />{dirty ? 'Cambios sin guardar' : `${images.length} ${images.length === 1 ? 'imagen en la galería' : 'imágenes en la galería'}`}</p><div><button className="cc-images-cancel" type="button" disabled={busy} onClick={onClose}>Cerrar</button><button className="cc-images-save" type="button" disabled={busy || !productImagesEnabled || !loaded || !dirty} onClick={save}><FiCheck aria-hidden="true" />{busy ? (loaded ? 'Guardando…' : 'Cargando…') : 'Guardar galería'}</button></div></footer>
  </dialog>;
}
