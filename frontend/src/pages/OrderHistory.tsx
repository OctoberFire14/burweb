
import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  History,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

import pedidoService, { type Pedido } from '../services/orderService';
import historyService, {
  type HistorialEstado,
} from '../services/historyService';

import './OrderHistory.css';

function formatoFecha(fecha: string): string {
  return new Date(fecha).toLocaleString('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function nombreEstado(estado: string | null): string {
  if (!estado) return 'Creación del pedido';

  return estado.replaceAll('_', ' ');
}

function obtenerError(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  ) {
    const response = (
      error as {
        response?: { data?: { message?: string } };
      }
    ).response;

    return response?.data?.message || 'No fue posible consultar el historial.';
  }

  return 'No fue posible conectar con el servidor.';
}

export default function OrderHistory() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [historiales, setHistoriales] = useState<
    Record<number, HistorialEstado[]>
  >({});
  const [busqueda, setBusqueda] = useState('');
  const [pedidoExpandido, setPedidoExpandido] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargarPedidos = async () => {
    try {
      setCargando(true);
      setError('');

      const datos = await pedidoService.listar();
      setPedidos(datos);
    } catch (err) {
      setError(obtenerError(err));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPedidos();
  }, []);

  const pedidosFiltrados = useMemo(
    () =>
      pedidos.filter((pedido) =>
        pedido.folio.toLowerCase().includes(busqueda.toLowerCase()),
      ),
    [pedidos, busqueda],
  );

  const consultarHistorial = async (pedidoId: number) => {
    if (pedidoExpandido === pedidoId) {
      setPedidoExpandido(null);
      return;
    }

    setPedidoExpandido(pedidoId);

    if (historiales[pedidoId]) return;

    try {
      setError('');

      const datos = await historyService.consultarPorPedido(pedidoId);

      setHistoriales((actuales) => ({
        ...actuales,
        [pedidoId]: datos,
      }));
    } catch (err) {
      setError(obtenerError(err));
      setPedidoExpandido(null);
    }
  };

  return (
    <main className="history-page">
      <header className="history-header">
        <div>
          <h1>Historial de pedidos</h1>
          <p>Consulta los cambios de estado y quién los realizó.</p>
        </div>

        <button
          className="history-refresh"
          onClick={cargarPedidos}
          title="Actualizar"
        >
          <RefreshCw size={18} />
          Actualizar
        </button>
      </header>

      <section className="history-summary">
        <History size={25} />
        <div>
          <strong>{pedidos.length}</strong>
          <span>Pedidos registrados</span>
        </div>
      </section>

      <section className="history-content">
        <div className="history-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Buscar por folio..."
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
          />
        </div>

        {error && <div className="history-error">{error}</div>}

        {cargando ? (
          <div className="history-empty">Cargando pedidos...</div>
        ) : pedidosFiltrados.length === 0 ? (
          <div className="history-empty">
            No se encontraron pedidos.
          </div>
        ) : (
          <div className="history-orders">
            {pedidosFiltrados.map((pedido) => {
              const expandido = pedidoExpandido === pedido.id;
              const eventos = historiales[pedido.id];

              return (
                <article className="history-order" key={pedido.id}>
                  <button
                    className="history-order-header"
                    onClick={() => consultarHistorial(pedido.id)}
                  >
                    <div>
                      <strong>{pedido.folio}</strong>
                      <span>
                        {formatoFecha(pedido.fechaCreacion)}
                      </span>
                    </div>

                    <div className="history-order-meta">
                      <span className={`history-state ${pedido.estado}`}>
                        {nombreEstado(pedido.estado)}
                      </span>

                      {expandido ? (
                        <ChevronUp size={19} />
                      ) : (
                        <ChevronDown size={19} />
                      )}
                    </div>
                  </button>

                  {expandido && (
                    <div className="history-timeline">
                      {!eventos ? (
                        <p className="history-loading">
                          Consultando cambios...
                        </p>
                      ) : eventos.length === 0 ? (
                        <p className="history-loading">
                          Este pedido todavía no tiene cambios registrados.
                        </p>
                      ) : (
                        eventos.map((evento) => (
                          <div
                            className="history-event"
                            key={evento.id}
                          >
                            <div className="history-event-marker" />

                            <div className="history-event-details">
                              <strong>
                                {evento.estadoAnterior
                                  ? `${nombreEstado(evento.estadoAnterior)} → ${nombreEstado(evento.estadoNuevo)}`
                                  : `Pedido creado: ${nombreEstado(evento.estadoNuevo)}`}
                              </strong>

                              <span>
                                Responsable: {evento.usuario}
                              </span>

                              <time>
                                {formatoFecha(evento.fechaCambio)}
                              </time>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
