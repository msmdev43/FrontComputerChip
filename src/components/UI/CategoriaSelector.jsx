// CategoriaSelector.jsx — versión icono grande
import "../../styles/components/UI/categoriaSelector.css";
export default function CategoriaSelector({
  categoria,
  activa,
  productoSeleccionado,
  onActivar,
}) {
  const completada = Boolean(productoSeleccionado);

  return (
    <button
      type="button"
      className={`cat-icon-btn ${activa ? 'cat-icon-btn--activa' : ''} ${
        completada ? 'cat-icon-btn--completada' : ''
      }`}
      onClick={onActivar}
      title={categoria.nombre}
      aria-pressed={activa}
    >
      {categoria.iconoGrande
        ? <img src={categoria.iconoGrande} alt="" className="cat-icon-btn__img" />
        : <span className="cat-icon-btn__symbol" aria-hidden="true">{categoria.icono}</span>}
      <span className="cat-icon-btn__name">{categoria.nombre}</span>
      {completada && (
        <span className="cat-icon-btn__check" aria-hidden>✓</span>
      )}
    </button>
  );
}
