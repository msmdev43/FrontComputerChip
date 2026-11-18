import { useEffect, useRef, useState } from 'react';
import clienteAxios from '../../config/axiosClient';
import { productImagesEnabled } from '../../services/checkoutService';
import '../../styles/admin/ProductImages.css';

export default function ProductImagesDialog({ product, onClose }) {
  const dialog = useRef(null);
  const [images, setImages] = useState([]);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);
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
      clienteAxios.get(endpoint).then(({ data }) => {
        if (!Array.isArray(data)) throw new Error('Respuesta de imágenes no válida.');
        if (active) { setImages([...data].sort((a,b) => a.orden - b.orden)); setLoaded(true); }
      }).catch(() => { if (active) setError('No pudimos cargar las imágenes. Cerrá y volvé a intentar.'); })
        .finally(() => { if (active) setBusy(false); });
    }
    return () => { active = false; element.close(); document.body.style.overflow = overflow; urls.forEach(url => URL.revokeObjectURL(url)); opener?.focus(); };
  }, [endpoint]);
  const select = event => {
    const files = [...event.target.files]; event.target.value = ''; setError('');
    if (images.length + files.length > 8) { setError('Podés cargar hasta 8 imágenes.'); return; }
    if (files.some(file => !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024 || file.size === 0)) { setError('Usá JPG, PNG o WebP de hasta 5 MB por imagen.'); return; }
    setImages(current => [...current, ...files.map(file => { const url = URL.createObjectURL(file); previews.current.push(url); return { localId: crypto.randomUUID(), file, url }; })]);
  };
  const move = (index, direction) => setImages(current => { const result = [...current]; [result[index], result[index + direction]] = [result[index + direction], result[index]]; return result; });
  const save = async () => {
    if (pending.current || !productImagesEnabled || !loaded) return;
    pending.current = true; setBusy(true); setError('');
    // Reemplazo atómico del conjunto: el servidor conserva IDs y aplica orden/eliminaciones.
    const body = new FormData();
    body.append('manifest', JSON.stringify(images.map((image, orden) => ({ id: image.id || null, archivo: image.file ? image.localId : null, orden, principal: orden === 0 }))));
    images.filter(image => image.file).forEach(image => body.append(image.localId, image.file));
    try { await clienteAxios.put(endpoint, body); onClose(); }
    catch { setError('No pudimos guardar las imágenes. Tu selección sigue disponible para reintentar.'); }
    finally { pending.current = false; setBusy(false); }
  };
  return <dialog ref={dialog} className="cc-images-dialog" aria-labelledby="cc-images-heading" onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    <header><div><small>GALERÍA DEL PRODUCTO</small><h2 id="cc-images-heading">Imágenes</h2><p>{product.nombre}</p></div><button type="button" disabled={busy} onClick={onClose} aria-label="Cerrar galería">✕</button></header>
    {!productImagesEnabled && <p className="cc-images-notice">Podés probar la selección, el orden y la imagen principal. La publicación estará disponible al habilitar la carga de imágenes. Las vistas previas se descartan al cerrar.</p>}
    {error && <p role="alert">{error}</p>}
    <label className="cc-images-upload">Agregar imágenes<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} onChange={select} /><small>Hasta 8 imágenes · JPG, PNG o WebP · Máximo 5 MB cada una</small></label>
    {busy && <p role="status">Procesando imágenes…</p>}
    {!images.length && !busy && <p className="cc-images-empty">Elegí imágenes para construir la galería. La primera será la principal.</p>}
    <ol className="cc-images-grid">{images.map((image,index) => <li key={image.localId || image.id}><img src={image.url} alt={`Vista ${index + 1} de ${product.nombre}`} /><strong>{index === 0 ? 'Principal' : `Imagen ${index + 1}`}</strong><div><button type="button" disabled={busy || index === 0} onClick={() => move(index,-1)} aria-label={`Mover imagen ${index + 1} antes`}>←</button><button type="button" disabled={busy || index === images.length-1} onClick={() => move(index,1)} aria-label={`Mover imagen ${index + 1} después`}>→</button><button type="button" disabled={busy} onClick={() => setImages(current => current.filter((_,i) => i !== index))}>Quitar</button></div></li>)}</ol>
    <footer><button type="button" disabled={busy} onClick={onClose}>Cerrar</button><button type="button" disabled={busy || !productImagesEnabled || !loaded} onClick={save}>Guardar galería</button></footer>
  </dialog>;
}
