
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from 'react';

import {
  CalendarDays,
  ChartColumnIncreasing,
  DollarSign,
  ShoppingBag,
  TrendingUp,
  RefreshCw,
} from 'lucide-react';

import estadisticaService, {
  type ResumenVentas,
  type VentaPorDia,
} from '../../services/estadisticaService';

import './Estadisticas.css';

const obtenerFechaLocal = (fecha: Date) => {
  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, '0');
  const day = String(fecha.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const obtenerInicioMes = () => {
  const hoy = new Date();
  return obtenerFechaLocal(
    new Date(hoy.getFullYear(), hoy.getMonth(), 1)
  );
};

const obtenerHoy = () => obtenerFechaLocal(new Date());

const formatoMoneda = (cantidad: number) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(cantidad ?? 0);

const formatoFecha = (fecha: string) => {
  const [year, month, day] = fecha.split('-').map(Number);

  return new Date(year, month - 1, day).toLocaleDateString(
    'es-MX',
    {
      day: '2-digit',
      month: 'short',
    }
  );
};

const resumenVacio: ResumenVentas = {
  totalVentas: 0,
  cantidadPedidos: 0,
  promedioPedido: 0,
};

export default function Estadisticas() {
  const [resumenGeneral, setResumenGeneral] =
    useState<ResumenVentas>(resumenVacio);

  const [resumenPeriodo, setResumenPeriodo] =
    useState<ResumenVentas>(resumenVacio);

  const [ventasDiarias, setVentasDiarias] =
    useState<VentaPorDia[]>([]);

  const [fechaInicio, setFechaInicio] =
    useState(obtenerInicioMes);

  const [fechaFin, setFechaFin] = useState(obtenerHoy);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargarEstadisticas = useCallback(
    async (inicio: string, fin: string) => {
      if (inicio > fin) {
        setError('La fecha inicial no puede ser posterior a la fecha final.');
        return;
      }

      setCargando(true);
      setError('');

      try {
        const [general, periodo, diarias] = await Promise.all([
          estadisticaService.obtenerResumenGeneral(),
          estadisticaService.obtenerResumenPeriodo(inicio, fin),
          estadisticaService.obtenerVentasPorDia(inicio, fin),
        ]);

        setResumenGeneral(general);
        setResumenPeriodo(periodo);
        setVentasDiarias(diarias);
      } catch (err) {
        console.error('Error al cargar estadísticas:', err);
        setError(
          'No fue posible cargar las estadísticas. Verifica tu conexión e inténtalo nuevamente.'
        );
      } finally {
        setCargando(false);
      }
    },
    []
  );

 useEffect(() => {
  cargarEstadisticas(obtenerInicioMes(), obtenerHoy());
}, [cargarEstadisticas]);

  const aplicarFiltro = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    cargarEstadisticas(fechaInicio, fechaFin);
  };

  const maximoVentas = Math.max(
    ...ventasDiarias.map((venta) => Number(venta.totalVentas) || 0),
    1
  );

  return (
    <main className="estadisticas-page">
      <header className="estadisticas-header">
        <div>
          <h1>Estadísticas y reportes</h1>
          <p>
            Consulta el rendimiento de ventas de la hamburguesería.
          </p>
        </div>

        <button
          className="estadisticas-refresh"
          onClick={() => cargarEstadisticas(fechaInicio, fechaFin)}
          disabled={cargando}
          type="button"
        >
          <RefreshCw size={17} />
          Actualizar
        </button>
      </header>

      {error && (
        <div className="estadisticas-error" role="alert">
          {error}
        </div>
      )}

      <section className="estadisticas-section">
        <div className="estadisticas-section-title">
          <TrendingUp size={20} />
          <h2>Resumen general</h2>
        </div>

        <div className="estadisticas-cards">
          <article className="estadistica-card">
            <div className="estadistica-card-icon ventas-icon">
              <DollarSign size={22} />
            </div>
            <div>
              <span>Ventas acumuladas</span>
              <strong>
                {cargando ? '...' : formatoMoneda(resumenGeneral.totalVentas)}
              </strong>
              <small>Pedidos entregados</small>
            </div>
          </article>

          <article className="estadistica-card">
            <div className="estadistica-card-icon pedidos-icon">
              <ShoppingBag size={22} />
            </div>
            <div>
              <span>Pedidos entregados</span>
              <strong>
                {cargando ? '...' : resumenGeneral.cantidadPedidos}
              </strong>
              <small>Total acumulado</small>
            </div>
          </article>

          <article className="estadistica-card">
            <div className="estadistica-card-icon promedio-icon">
              <ChartColumnIncreasing size={22} />
            </div>
            <div>
              <span>Promedio por pedido</span>
              <strong>
                {cargando ? '...' : formatoMoneda(resumenGeneral.promedioPedido)}
              </strong>
              <small>Promedio de venta</small>
            </div>
          </article>
        </div>
      </section>

      <section className="estadisticas-section">
        <div className="estadisticas-section-title">
          <CalendarDays size={20} />
          <h2>Reporte por periodo</h2>
        </div>

        <form className="estadisticas-filtros" onSubmit={aplicarFiltro}>
          <label>
            Fecha inicial
            <input
              type="date"
              value={fechaInicio}
              max={fechaFin}
              onChange={(event) => setFechaInicio(event.target.value)}
              required
            />
          </label>

          <label>
            Fecha final
            <input
              type="date"
              value={fechaFin}
              min={fechaInicio}
              max={obtenerHoy()}
              onChange={(event) => setFechaFin(event.target.value)}
              required
            />
          </label>

          <button type="submit" disabled={cargando}>
            Consultar periodo
          </button>
        </form>

        <div className="estadisticas-cards periodo-cards">
          <article className="estadistica-card">
            <div className="estadistica-card-icon ventas-icon">
              <DollarSign size={22} />
            </div>
            <div>
              <span>Ventas del periodo</span>
              <strong>
                {cargando ? '...' : formatoMoneda(resumenPeriodo.totalVentas)}
              </strong>
              <small>Ingresos de pedidos entregados</small>
            </div>
          </article>

          <article className="estadistica-card">
            <div className="estadistica-card-icon pedidos-icon">
              <ShoppingBag size={22} />
            </div>
            <div>
              <span>Pedidos entregados</span>
              <strong>
                {cargando ? '...' : resumenPeriodo.cantidadPedidos}
              </strong>
              <small>En el periodo seleccionado</small>
            </div>
          </article>

          <article className="estadistica-card">
            <div className="estadistica-card-icon promedio-icon">
              <ChartColumnIncreasing size={22} />
            </div>
            <div>
              <span>Promedio por pedido</span>
              <strong>
                {cargando ? '...' : formatoMoneda(resumenPeriodo.promedioPedido)}
              </strong>
              <small>Durante el periodo</small>
            </div>
          </article>
        </div>
      </section>

      <section className="estadisticas-section">
        <div className="estadisticas-section-title">
          <ChartColumnIncreasing size={20} />
          <h2>Ventas por día</h2>
        </div>

        <div className="estadisticas-grafica">
          {cargando ? (
            <p className="estadisticas-empty">Cargando información...</p>
          ) : ventasDiarias.length === 0 ? (
            <p className="estadisticas-empty">
              No hay ventas registradas en el periodo seleccionado.
            </p>
          ) : (
            <>
              <div className="grafica-resumen">
                <span>Ingresos diarios</span>
                <strong>{formatoMoneda(resumenPeriodo.totalVentas)}</strong>
              </div>

              <div className="grafica-barras">
                {ventasDiarias.map((venta) => {
                  const importe = Number(venta.totalVentas) || 0;
                  const altura = (importe / maximoVentas) * 100;

                  return (
                    <div className="grafica-columna" key={venta.fecha}>
                      <div className="grafica-barra-contenedor">
                        <span className="grafica-tooltip">
                          {formatoMoneda(importe)}
                          <br />
                          {venta.cantidadPedidos} pedidos
                        </span>

                        <div
                          className="grafica-barra"
                          style={{
                            height: `${Math.max(altura, importe > 0 ? 3 : 0)}%`,
                          }}
                        />
                      </div>

                      <span className="grafica-fecha">
                        {formatoFecha(venta.fecha)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="estadisticas-section">
        <div className="estadisticas-section-title">
          <ShoppingBag size={20} />
          <h2>Detalle de ventas diarias</h2>
        </div>

        <div className="estadisticas-tabla-contenedor">
          <table className="estadisticas-tabla">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Pedidos entregados</th>
                <th>Ingresos</th>
              </tr>
            </thead>

            <tbody>
              {!cargando && ventasDiarias.length === 0 ? (
                <tr>
                  <td colSpan={3} className="tabla-vacia">
                    No hay información para mostrar.
                  </td>
                </tr>
              ) : (
                ventasDiarias.map((venta) => (
                  <tr key={venta.fecha}>
                    <td>{formatoFecha(venta.fecha)}</td>
                    <td>{venta.cantidadPedidos}</td>
                    <td>{formatoMoneda(venta.totalVentas)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
