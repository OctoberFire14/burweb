
import {
  ClipboardList,
  DollarSign,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';

const indicadores = [
  {
    titulo: 'Ventas del día',
    valor: '$0.00',
    descripcion: 'Pedidos entregados',
    icono: DollarSign,
  },
  {
    titulo: 'Pedidos',
    valor: '0',
    descripcion: 'Pedidos registrados',
    icono: ClipboardList,
  },
  {
    titulo: 'Productos',
    valor: '0',
    descripcion: 'Productos disponibles',
    icono: ShoppingBag,
  },
  {
    titulo: 'Promedio por pedido',
    valor: '$0.00',
    descripcion: 'Ticket promedio',
    icono: TrendingUp,
  },
];

export default function Dashboard() {
  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Resumen general de tu hamburguesería.</p>
        </div>
      </div>

      <div className="stats-grid">
        {indicadores.map(({ titulo, valor, descripcion, icono: Icono }) => (
          <article className="stat-card" key={titulo}>
            <div className="stat-card-top">
              <span>{titulo}</span>
              <div className="stat-icon">
                <Icono size={22} />
              </div>
            </div>

            <h2>{valor}</h2>
            <p>{descripcion}</p>
          </article>
        ))}
      </div>

      <section className="dashboard-section">
        <h2>Actividad reciente</h2>
        <div className="empty-state">
          <ClipboardList size={38} />
          <p>Aquí aparecerán los pedidos recientes.</p>
        </div>
      </section>
    </section>
  );
}
