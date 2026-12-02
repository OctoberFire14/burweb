
import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

import OrderCard from '../../components/OrderCard';
import pedidoService, {
  type Pedido,
  type EstadoPedido,
} from '../../services/orderService';

const filtros = [
  { valor: 'TODOS', etiqueta: 'Todos' },
  { valor: 'PENDIENTE', etiqueta: 'Pendientes' },
  { valor: 'EN_PREPARACION', etiqueta: 'En preparación' },
  { valor: 'LISTO', etiqueta: 'Listos' },
  { valor: 'ENTREGADO', etiqueta: 'Entregados' },
  { valor: 'CANCELADO', etiqueta: 'Cancelados' },
];

export default function Orders() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [filtro, setFiltro] = useState('TODOS');
  const [cargando, setCargando] = useState(true);
  const [actualizandoId, setActualizandoId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const cargarPedidos = useCallback(async () => {
    try {
      setError('');
      const datos = await pedidoService.listar();
      setPedidos(datos);
    } catch {
      setError('No fue posible cargar los pedidos.');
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
        anteriores.map((pedido) =>
          pedido.id === id ? actualizado : pedido,
        ),
      );
    } catch {
      setError('No fue posible actualizar el estado del pedido.');
    } finally {
      setActualizandoId(null);
    }
  };

  const pedidosFiltrados = pedidos.filter(
    (pedido) => filtro === 'TODOS' || pedido.estado === filtro,
  );

  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>Pedidos</h1>
          <p>Consulta y administra los pedidos registrados.</p>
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

      <div className="order-filters">
        {filtros.map((opcion) => (
          <button
            key={opcion.valor}
            className={filtro === opcion.valor ? 'selected' : ''}
            onClick={() => setFiltro(opcion.valor)}
          >
            {opcion.etiqueta}
          </button>
        ))}
      </div>

      {error && <p className="module-error">{error}</p>}

      {cargando ? (
        <p className="module-message">Cargando pedidos...</p>
      ) : pedidosFiltrados.length === 0 ? (
        <div className="empty-state">
          <p>No hay pedidos para mostrar.</p>
        </div>
      ) : (
        <div className="orders-grid">
          {pedidosFiltrados.map((pedido) => (
            <OrderCard
              key={pedido.id}
              pedido={pedido}
              rol="ADMIN"
              actualizando={actualizandoId === pedido.id}
              onCambiarEstado={cambiarEstado}
            />
          ))}
        </div>
      )}
    </section>
  );
}
