
import {
  Check,
  Clock,
  ChefHat,
  X,
  PackageCheck,
} from 'lucide-react';

import type {
  Pedido,
  EstadoPedido,
} from '../services/orderService';

interface Props {
  pedido: Pedido;
  rol: 'ADMIN' | 'COCINERO';
  actualizando: boolean;
  onCambiarEstado: (
    id: number,
    estado: EstadoPedido,
  ) => void;
}

const etiquetasEstado: Record<EstadoPedido, string> = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'En preparación',
  LISTO: 'Listo',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
};

const formatoMoneda = (valor: number) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(valor);

export default function OrderCard({
  pedido,
  rol,
  actualizando,
  onCambiarEstado,
}: Props) {
  const fecha = new Date(pedido.fechaCreacion);

  return (
    <article className="order-card">
      <div className="order-card-header">
        <div>
          <h3>{pedido.folio}</h3>
          <span className="order-date">
            <Clock size={14} />
            {fecha.toLocaleString('es-MX')}
          </span>
        </div>

        <span className={`order-status ${pedido.estado.toLowerCase()}`}>
          {etiquetasEstado[pedido.estado]}
        </span>
      </div>

      <div className="order-card-body">
        {pedido.detalles.map((detalle) => (
          <div className="order-product" key={detalle.id}>
            <div className="order-product-heading">
              <strong>
                {detalle.cantidad} × {detalle.nombreProducto}
              </strong>
              <strong>{formatoMoneda(detalle.subtotal)}</strong>
            </div>

            {detalle.terminoCoccion && (
              <p className="order-detail">
                Término: {detalle.terminoCoccion}
              </p>
            )}

            {detalle.indicaciones && (
              <p className="order-detail">
                Indicaciones: {detalle.indicaciones}
              </p>
            )}

            {detalle.modificaciones?.length > 0 && (
              <ul className="modification-list">
                {detalle.modificaciones.map((modificacion) => (
                  <li key={modificacion.id}>
                    {modificacion.tipoModificacion}: {modificacion.nombreIngrediente}
                    {modificacion.tipoModificacion === 'EXTRA' &&
                      ` (+${formatoMoneda(modificacion.ajustePrecio)})`}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      <div className="order-card-footer">
        <div>
          <span>Pago: {pedido.formaPago}</span>
          <strong>Total: {formatoMoneda(pedido.total)}</strong>
        </div>

        <div className="order-actions">
          {rol === 'COCINERO' && pedido.estado === 'PENDIENTE' && (
            <button
              className="action-button preparing"
              disabled={actualizando}
              onClick={() => onCambiarEstado(pedido.id, 'EN_PREPARACION')}
            >
              <ChefHat size={16} />
              Preparar
            </button>
          )}

          {rol === 'COCINERO' && pedido.estado === 'EN_PREPARACION' && (
            <button
              className="action-button ready"
              disabled={actualizando}
              onClick={() => onCambiarEstado(pedido.id, 'LISTO')}
            >
              <Check size={16} />
              Marcar listo
            </button>
          )}

          {rol === 'ADMIN' && pedido.estado === 'LISTO' && (
            <button
              className="action-button ready"
              disabled={actualizando}
              onClick={() => onCambiarEstado(pedido.id, 'ENTREGADO')}
            >
              <PackageCheck size={16} />
              Entregar
            </button>
          )}

          {rol === 'ADMIN' &&
            ['PENDIENTE', 'EN_PREPARACION'].includes(pedido.estado) && (
              <button
                className="action-button cancel"
                disabled={actualizando}
                onClick={() => onCambiarEstado(pedido.id, 'CANCELADO')}
              >
                <X size={16} />
                Cancelar
              </button>
            )}
        </div>
      </div>
    </article>
  );
}
