
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';

import Login from '../pages/Login';
import Orders from '../pages/admin/Orders';
import Dashboard from '../pages/admin/Dashboard';
import KitchenOrders from '../pages/kitchen/KitchenOrders';


import AdminLayout from '../layouts/AdminLayout';
import KitchenLayout from '../layouts/KitchenLayout';
import Products from '../pages/Products';
import Categories from '../pages/admin/Categories';
import Ingredients from '../pages/admin/Ingredients';
import OrderHistory from '../pages/OrderHistory';
import Estadisticas from '../pages/admin/Estadisticas';
import NuevoPedido from '../pages/admin/NuevoPedido';
import Complementos from '../pages/admin/Complementos';

function Inicio() {
  const { usuario, cargando } = useAuth();

  if (cargando) return <p>Cargando...</p>;

  if (!usuario) return <Navigate to="/login" replace />;

  return (
    <Navigate
      to={usuario.rol === 'ADMIN' ? '/admin' : '/cocina'}
      replace
    />
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute roles={['ADMIN']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<Dashboard />} />

           <Route path="/admin/nuevo-pedido" element={<NuevoPedido />} />

          <Route path="/admin/pedidos" element={<Orders />} />

          <Route
            path="/admin/productos"
            element={<Products />}
          />

          <Route
            path="/admin/categorias"
            element={<Categories />}
          />

          <Route
            path="/admin/ingredientes"
            element={<Ingredients />}
          />

          <Route
            path="/admin/historial"
            element={<OrderHistory />}
          />

          <Route
            path="/admin/estadisticas"
            element={<Estadisticas />}
          />

          <Route path="/admin/complementos" element={<Complementos />} />

        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['COCINERO']} />}>
        <Route element={<KitchenLayout />}>
          <Route path="/cocina" element={<KitchenOrders />} />
        </Route>
      </Route>

      <Route path="/" element={<Inicio />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
