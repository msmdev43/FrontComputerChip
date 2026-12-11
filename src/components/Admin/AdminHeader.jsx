import { useAdmin } from '../../context/AdminContext';
import { useMessageBox } from '../UI/MessageBox';
import '../../styles/components/admin/AdminHeader.css';

const AdminHeader = ({ title, subtitle }) => {
  const { logout } = useAdmin();
  const { confirmMessage, MessageBox } = useMessageBox();

  const currentDate = new Date().toLocaleDateString('es-AR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const handleLogout = async () => {
    const confirmed = await confirmMessage(
      '¿Estás seguro de que deseas cerrar sesión?',
      {
        title: 'Cerrar sesión',
        confirmText: 'Salir',
        cancelText: 'Cancelar'
      }
    );

    if (confirmed) {
      await logout();
    }
  };

  return (
    <>
      <header className="admin-header">
        <div className="header-left">
          <h1 className="header-title">{title}</h1>

          {subtitle && (
            <p className="header-subtitle">{subtitle}</p>
          )}

          <span className="header-date">
            📅 {currentDate}
          </span>
        </div>

        <div className="header-right">
          <div className="header-user">
            <span className="user-avatar">A</span>
            <span className="user-name">Administrador</span>
          </div>

          <button
            className="header-logout-btn"
            onClick={handleLogout}
            title="Cerrar sesión"
          >
            <span>🚪</span>
            <span>Salir</span>
          </button>
        </div>
      </header>

      <MessageBox />
    </>
  );
};

export default AdminHeader;