
interface Props {
  titulo: string;
  descripcion: string;
}

export default function PlaceholderPage({ titulo, descripcion }: Props) {
  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>{titulo}</h1>
          <p>{descripcion}</p>
        </div>
      </div>

      <div className="empty-state">
        <p>Este módulo está pendiente de implementación.</p>
      </div>
    </section>
  );
}
