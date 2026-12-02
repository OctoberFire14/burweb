
import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

import OrderCard from '../../components/OrderCard';
import pedidoService, {
  type Pedido,
  type EstadoPedido,
} from '../../services/orderService';

export default function KitchenOrders() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);
  const [actualizandoId, setActualizandoId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const cargarPedidos = useCallback(async () => {
    try {
      setError('');

      const datos = await pedidoService.listar();

      setPedidos(
        datos.filter((pedido) =>
          ['PENDIENTE', 'EN_PREPARACION'].includes(pedido.estado),
        ),
      );
    } catch {
      setError('No fue posible cargar los pedidos de cocina.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarPedidos();
  }, [cargarPedidos]);

  const cambiarEstado = async (
    id: number,
    estado: EstadoPedido,
  ) => {
    try {
      setActualizandoId(id);
      setError('');

      const actualizado = await pedidoService.actualizarEstado(id, estado);

      setPedidos((anteriores) =>
        anteriores
          .map((pedido) => pedido.id === id ? actualizado : pedido)
          .filter((pedido) =>
            ['PENDIENTE', 'EN_PREPARACION'].includes(pedido.estado),
          ),
      );
    } catch {
      setError('No fue posible actualizar el estado del pedido.');
    } finally {
      setActualizandoId(null);
    }
  };

  const pendientes = pedidos.filter(
    (pedido) => pedido.estado === 'PENDIENTE',
  ).length;

  const enPreparacion = pedidos.filter(
    (pedido) => pedido.estado === 'EN_PREPARACION',
  ).length;

  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>Pedidos de cocina</h1>
          <p>Administra los pedidos que necesitan preparación.</p>
        </div>

        <button
          className="refresh-button"
          onClick={cargarPedidos}
          disabled={cargando}
        >
          <RefreshCw size={17} />
          Actualizar
        </button>
      </div>

      <div className="kitchen-summary">
        <div>
          <span>Pendientes</span>
          <strong>{pendientes}</strong>
        </div>

        <div>
          <span>En preparación</span>
          <strong>{enPreparacion}</strong>
        </div>
      </div>

      {error && <p className="module-error">{error}</p>}

      {cargando ? (
        <p className="module-message">Cargando pedidos...</p>
      ) : pedidos.length === 0 ? (
        <div className="empty-state kitchen-empty">
          <p>No hay pedidos pendientes de preparación.</p>
        </div>
      ) : (
        <div className="orders-grid">
          {pedidos.map((pedido) => (
            <OrderCard
              key={pedido.id}
              pedido={pedido}
              rol="COCINERO"
              actualizando={actualizandoId === pedido.id}
              onCambiarEstado={cambiarEstado}
            />
          ))}
        </div>
      )}
    </section>
  );
}
