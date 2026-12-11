import { useState } from 'react';
import AdminSidebar from '../../components/Admin/AdminSidebar';
import AdminHeader from '../../components/Admin/AdminHeader';
import { CURRENCY } from '../../config/currency';
import '../../styles/admin/AdminSettings.css';
import '../../styles/admin/ComputerChipAdmin.css';

import { useMessageBox } from '../../components/UI/MessageBox';
const AdminSettings = () => {
  const { alertMessage, confirmMessage, MessageBox } = useMessageBox();
  const [settings, setSettings] = useState(() => {
    const defaults = {
      siteName: 'Computer Chip',
      siteEmail: 'info@computerchip.com',
      currency: CURRENCY.currency, // ARS por defecto
      taxRate: '21',
      maintenanceMode: false
    };

    const saved = localStorage.getItem('adminSettings');
    if (!saved) return defaults;

    try {
      return { ...defaults, ...JSON.parse(saved) };
    } catch (error) {
      console.error('Error al cargar settings:', error);
      return defaults;
    }
  });

  const [message, setMessage] = useState('');

  const currencyOptions = [
    { value: 'ARS', label: 'ARS - Peso Argentino' },
    { value: 'USD', label: 'USD - Dólar' },
    { value: 'EUR', label: 'EUR - Euro' },
    { value: 'CLP', label: 'CLP - Peso Chileno' },
    { value: 'BRL', label: 'BRL - Real Brasileño' },
    { value: 'MXN', label: 'MXN - Peso Mexicano' }
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings({
      ...settings,
      [name]: type === 'checkbox' ? checked : value
    });
    setMessage('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem('adminSettings', JSON.stringify(settings));
    setMessage('Preferencias guardadas en este navegador. No modifican la configuración de la tienda.');
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div className="admin-dashboard cc-admin-ui cc-management-page cc-settings-page">
      <AdminSidebar />
      <div className="admin-main">
        <AdminHeader title="Configuración" />
        <div className="admin-content">
          <div className="admin-page-content">
            <div className="page-header">
              <div>
                <span className="cc-eyebrow">SISTEMA</span>
                <h2>Configuración</h2>
                <p className="cc-page-description">Preferencias locales del panel y accesos a las herramientas del sistema.</p>
              </div>
            </div>

            <div className="settings-container cc-settings-card">
              <div className="cc-settings-intro">
                <h3>Preferencias locales</h3>
                <p>Estos valores se guardan solo en este navegador. No modifican la configuración real de la tienda.</p>
              </div>

              {message && (
                <div className="cc-feedback" role="status">
                  {message}
                </div>
              )}

              <form onSubmit={handleSubmit} className="settings-form">
                <div className="form-group">
                  <label>Nombre del Sitio</label>
                  <input
                    type="text"
                    name="siteName"
                    value={settings.siteName}
                    onChange={handleChange}
                    className="settings-input"
                  />
                </div>

                <div className="form-group">
                  <label>Email de Contacto</label>
                  <input
                    type="email"
                    name="siteEmail"
                    value={settings.siteEmail}
                    onChange={handleChange}
                    className="settings-input"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Moneda</label>
                    <select
                      name="currency"
                      value={settings.currency}
                      onChange={handleChange}
                      className="settings-select"
                    >
                      {currencyOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>IVA (%)</label>
                    <input
                      type="number"
                      name="taxRate"
                      value={settings.taxRate}
                      onChange={handleChange}
                      className="settings-input"
                      min="0"
                      max="100"
                    />
                  </div>
                </div>

                <div className="form-check">
                  <label>
                    <input
                      type="checkbox"
                      name="maintenanceMode"
                      checked={settings.maintenanceMode}
                      onChange={handleChange}
                    />
                    Modo Mantenimiento
                  </label>
                </div>

                <button type="submit" className="btn-primary">
                  💾 Guardar Configuración
                </button>
              </form>

              <div className="settings-actions">
                <h3>Acciones del Sistema</h3>
                <div className="action-buttons">
                  <button className="btn-danger" onClick={async () => {
                    if (await confirmMessage('¿Eliminar las preferencias locales de este navegador?')) {
                      localStorage.removeItem('adminSettings');
                      await alertMessage('Preferencias locales eliminadas. Recargá la página para ver los valores iniciales.');
                    }
                  }}>
                    🗑️ Borrar preferencias locales
                  </button>
                  <button className="btn-warning" disabled title="Disponible cuando el servidor implemente exportación">📊 Exportar datos · Próximamente</button>
                  <button className="btn-info" disabled title="Disponible cuando el servidor implemente registros">📋 Ver registros · Próximamente</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <MessageBox />
    </div>
  );
};

export default AdminSettings;