import { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useCustomer } from '../context/CustomerContext';
import { customerAuthService } from '../services/customerAuthService';
import usuarioService from '../services/usuarioService';
import '../styles/Account.css';

export default function MyAccount() {
  const { user, isAuthenticated, logout } = useCustomer();
  
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    nombreCompleto: '',
    celular: '',
    pais: '',
    provincia: '',
    ciudad: '',
    calle: '',
    numero: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated) return;

    customerAuthService.getMe()
      .then(data => { 
        if (active) {
          setProfile(data);
          setFormData({
            nombreCompleto: data.nombreCompleto || '',
            celular: data.celular || '',
            pais: data.pais || '',
            provincia: data.provincia || '',
            ciudad: data.ciudad || '',
            calle: data.calle || '',
            numero: data.numero || ''
          });
        } 
      })
      .catch(() => { if (active) setError('No pudimos cargar tu perfil.'); })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [isAuthenticated, user?.id, attempt]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setSuccessMsg('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMsg('');
    setError('');

    try {
      const userId = profile?.id || user?.id; 
      const payload = { ...formData, id: userId }; 
      
      await usuarioService.putPerfil(userId, payload);
      
      setSuccessMsg('¡Perfil actualizado con éxito!');
      setProfile({ ...profile, ...formData });
    } catch {
      setError('No se pudo guardar. Por favor, intenta nuevamente.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="account-page">
      {loading ? (
        <div className="account-loader"><p>Cargando tu perfil…</p></div>
      ) : error && !profile ? (
        <div role="alert" className="alert alert-error">
          <p>{error}</p>
          <button type="button" className="btn btn-outline" onClick={() => {
            setError(''); setLoading(true); setAttempt(value => value + 1);
          }}>Reintentar</button>
        </div>
      ) : (
        <div className="account-grid">
          
          {/* Panel Izquierdo */}
          <aside className="account-sidebar">
            <div className="avatar-wrapper">
              <div className="account-avatar">
                {formData.nombreCompleto?.charAt(0).toUpperCase() || 'U'}
              </div>
            </div>
            <h2>{formData.nombreCompleto || 'Tu perfil'}</h2>
            <p className="account-email">{profile?.email || 'Sin correo'}</p>
            
            <div className="sidebar-actions">
              <Link className="btn btn-outline" to="/mis-favoritos">
                Mis Favoritos ❤️
              </Link>
              <Link className="btn btn-outline" to="/mis-pedidos">
                Mis Pedidos
              </Link>
              <button 
                className="btn btn-outline-danger" 
                onClick={async () => { try { await logout(); } catch { /* */ } }}
              >
                Cerrar sesión
              </button>
            </div>
          </aside>

          {/* Panel Derecho (Formulario) */}
          <main className="account-main">
            <div className="main-header">
              <h2>Datos Personales</h2>
              <p>Actualizá tu información de contacto y envío.</p>
            </div>
            
            {error && <div role="alert" className="alert alert-error">{error}</div>}
            {successMsg && <div role="status" className="alert alert-success">{successMsg}</div>}

            <form onSubmit={handleSubmit} className="account-form">
              <div className="form-section">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="perfil-nombreCompleto">Nombre Completo</label>
                    <input id="perfil-nombreCompleto" type="text" name="nombreCompleto" value={formData.nombreCompleto} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label htmlFor="perfil-celular">Celular</label>
                    <input id="perfil-celular" type="tel" name="celular" value={formData.celular} onChange={handleChange} placeholder="Ej: +54 9 11..." />
                  </div>
                </div>
                
                <div className="form-group">
                  <label htmlFor="perfil-email">Correo Electrónico</label>
                  <input id="perfil-email" type="email" value={profile?.email || ''} disabled className="input-disabled" />
                  <small className="help-text">El correo no se puede modificar por seguridad.</small>
                </div>
              </div>

              <div className="form-section">
                <h3 className="section-title">Dirección de Envío</h3>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="perfil-pais">País</label>
                    <input id="perfil-pais" type="text" name="pais" value={formData.pais} onChange={handleChange} placeholder="Ej: Argentina" />
                  </div>
                  <div className="form-group">
                    <label htmlFor="perfil-provincia">Provincia</label>
                    <input id="perfil-provincia" type="text" name="provincia" value={formData.provincia} onChange={handleChange} placeholder="Ej: Buenos Aires" />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="perfil-ciudad">Ciudad</label>
                    <input id="perfil-ciudad" type="text" name="ciudad" value={formData.ciudad} onChange={handleChange} placeholder="Ej: CABA" />
                  </div>
                  <div className="form-group" style={{ flex: 2 }}>
                    <label htmlFor="perfil-calle">Calle</label>
                    <input id="perfil-calle" type="text" name="calle" value={formData.calle} onChange={handleChange} placeholder="Ej: Av. Corrientes" />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label htmlFor="perfil-numero">Número</label>
                    <input id="perfil-numero" type="text" name="numero" value={formData.numero} onChange={handleChange} placeholder="Ej: 1234" />
                  </div>
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                  {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </main>
        </div>
      )}
    </section>
  );
}
