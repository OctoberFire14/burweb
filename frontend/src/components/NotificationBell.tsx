
import { useCallback, useEffect, useState } from 'react';
import { Bell, Check, X } from 'lucide-react';
import notificationService, {
  type Notificacion,
} from '../services/notificationService';
import './NotificationBell.css';

function formatoFecha(fecha: string): string {
  return new Date(fecha).toLocaleString('es-MX', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

export default function NotificationBell() {
  const [abierto, setAbierto] = useState(false);
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [contador, setContador] = useState(0);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const cargarContador = useCallback(async () => {
    try {
      const cantidad = await notificationService.contarNoLeidas();
      setContador(cantidad);
    } catch {
      // La consulta se reintentará en la siguiente actualización.
    }
  }, []);

  const cargarNotificaciones = useCallback(async () => {
    try {
      setCargando(true);
      setError('');

      const datos = await notificationService.listar();
      setNotificaciones(datos);
      setContador(datos.filter((item) => !item.leida).length);
    } catch {
      setError('No fue posible cargar las notificaciones.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarContador();

    const intervalo = window.setInterval(cargarContador, 15000);

    return () => window.clearInterval(intervalo);
  }, [cargarContador]);

  useEffect(() => {
    if (abierto) cargarNotificaciones();
  }, [abierto, cargarNotificaciones]);

  const marcarLeida = async (notificacion: Notificacion) => {
    if (notificacion.leida) return;

    try {
      await notificationService.marcarLeida(notificacion.id);

      setNotificaciones((actuales) =>
        actuales.map((item) =>
          item.id === notificacion.id
            ? { ...item, leida: true }
            : item,
        ),
      );

      setContador((actual) => Math.max(0, actual - 1));
    } catch {
      setError('No fue posible marcar la notificación como leída.');
    }
  };

  return (
    <div className="notification-container">
      <button
        className="notification-trigger"
        onClick={() => setAbierto((actual) => !actual)}
        aria-label="Notificaciones"
        aria-expanded={abierto}
      >
        <Bell size={21} />

        {contador > 0 && (
          <span className="notification-counter">
            {contador > 99 ? '99+' : contador}
          </span>
        )}
      </button>

      {abierto && (
        <>
          <button
            className="notification-backdrop"
            aria-label="Cerrar notificaciones"
            onClick={() => setAbierto(false)}
          />

          <section className="notification-panel">
            <header className="notification-header">
              <div>
                <h3>Notificaciones</h3>
                <span>{contador} sin leer</span>
              </div>

              <button
                onClick={() => setAbierto(false)}
                aria-label="Cerrar"
              >
                <X size={19} />
              </button>
            </header>

            {error && <p className="notification-error">{error}</p>}

            {cargando ? (
              <div className="notification-empty">Cargando...</div>
            ) : notificaciones.length === 0 ? (
              <div className="notification-empty">
                No tienes notificaciones.
              </div>
            ) : (
              <div className="notification-list">
                {notificaciones.map((notificacion) => (
                  <article
                    key={notificacion.id}
                    className={`notification-item ${
                      notificacion.leida ? 'read' : 'unread'
                    }`}
                  >
                    <div className="notification-item-content">
                      <strong>{notificacion.folioPedido}</strong>
                      <p>{notificacion.mensaje}</p>
                      <time>
                        {formatoFecha(notificacion.fechaCreacion)}
                      </time>
                    </div>

                    {!notificacion.leida && (
                      <button
                        className="notification-read-button"
                        title="Marcar como leída"
                        onClick={() => marcarLeida(notificacion)}
                      >
                        <Check size={17} />
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}

            <footer className="notification-footer">
              <button onClick={cargarNotificaciones}>
                Actualizar
              </button>
            </footer>
          </section>
        </>
      )}
    </div>
  );
}
