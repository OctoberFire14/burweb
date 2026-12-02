
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Package,
  Tags,
  Carrot,
  ChartNoAxesCombined,
  History,
  ChefHat,
  PackageArrowBendUpLeft,
  Plus,
} from 'lucide-react';

interface SidebarProps {
  rol: 'ADMIN' | 'COCINERO';
}

const enlacesAdmin = [
  { nombre: 'Dashboard', ruta: '/admin', icono: LayoutDashboard },
  { nombre: 'Crear pedido', ruta: '/admin/nuevo-pedido', icono: PackageArrowBendUpLeft },
  { nombre: 'Pedidos', ruta: '/admin/pedidos', icono: ClipboardList },
  { nombre: 'Productos', ruta: '/admin/productos', icono: Package },
  { nombre: 'Categorías', ruta: '/admin/categorias', icono: Tags },
  { nombre: 'Ingredientes', ruta: '/admin/ingredientes', icono: Carrot },
  { nombre: 'Historial', ruta: '/admin/historial', icono: History },
  { nombre: 'Estadísticas', ruta: '/admin/estadisticas', icono: ChartNoAxesCombined },
  { nombre: 'Complementos', ruta: '/admin/complementos', icono: Plus },
];

const enlacesCocina = [
  { nombre: 'Pedidos', ruta: '/cocina', icono: ClipboardList },
];

export default function Sidebar({ rol }: SidebarProps) {
  const enlaces = rol === 'ADMIN' ? enlacesAdmin : enlacesCocina;

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <ChefHat size={30} />
        <div>
          <h2>Hamburguesería</h2>
          <span>{rol === 'ADMIN' ? 'Administración' : 'Cocina'}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <span className="sidebar-section">MENÚ PRINCIPAL</span>

        {enlaces.map(({ nombre, ruta, icono: Icono }) => (
          <NavLink
            key={ruta}
            to={ruta}
            end={ruta === '/admin' || ruta === '/cocina'}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <Icono size={20} />
            <span>{nombre}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span> Sistema de gestión</span>
        <small>Hamburguesería v1.0</small>
      </div>
    </aside>
  );
}
