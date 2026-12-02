
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Power,
  X,
  RefreshCw,
  Leaf,
  DollarSign,
} from 'lucide-react';

import ingredientService, {
  type Ingrediente,
  type IngredienteRequest,
} from '../../services/ingredientService';

import './Ingredients.css';

const formularioInicial: IngredienteRequest = {
  nombre: '',
  descripcion: '',
  activo: true,
  precioExtra: 0,
};

function obtenerMensajeError(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  ) {
    const response = (
      error as {
        response?: {
          data?: { message?: string };
        };
      }
    ).response;

    return response?.data?.message || 'Ocurrió un error en la operación.';
  }

  return 'No fue posible conectar con el servidor.';
}

function formatoPrecio(precio: number): string {
  return Number(precio).toLocaleString('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });
}

export default function Ingredients() {
  const [ingredientes, setIngredientes] = useState<Ingrediente[]>([]);

  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('TODOS');

  const [formulario, setFormulario] =
    useState<IngredienteRequest>(formularioInicial);

  const [ingredienteEditando, setIngredienteEditando] =
    useState<number | null>(null);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const cargarIngredientes = async () => {
    try {
      setCargando(true);
      setError('');

      const datos = await ingredientService.listar();

      setIngredientes(datos);
    } catch (err) {
      setError(obtenerMensajeError(err));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarIngredientes();
  }, []);

  const ingredientesFiltrados = useMemo(() => {
    return ingredientes.filter((ingrediente) => {
      const coincideNombre = ingrediente.nombre
        .toLowerCase()
        .includes(busqueda.toLowerCase());

      const coincideEstado =
        filtro === 'TODOS' ||
        (filtro === 'ACTIVOS' && ingrediente.activo) ||
        (filtro === 'INACTIVOS' && !ingrediente.activo);

      return coincideNombre && coincideEstado;
    });
  }, [ingredientes, busqueda, filtro]);

  const activos = ingredientes.filter((i) => i.activo).length;
  const inactivos = ingredientes.length - activos;

  const totalPreciosExtra = ingredientes
    .filter((i) => i.activo)
    .reduce((total, ingrediente) => {
      return total + Number(ingrediente.precioExtra);
    }, 0);

  const abrirRegistro = () => {
    setFormulario(formularioInicial);
    setIngredienteEditando(null);
    setError('');
    setModalAbierto(true);
  };

  const abrirEdicion = (ingrediente: Ingrediente) => {
    setFormulario({
      nombre: ingrediente.nombre,
      descripcion: ingrediente.descripcion || '',
      activo: ingrediente.activo,
      precioExtra: Number(ingrediente.precioExtra),
    });

    setIngredienteEditando(ingrediente.id);
    setError('');
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    if (guardando) return;

    setModalAbierto(false);
    setIngredienteEditando(null);
    setFormulario(formularioInicial);
  };

  const guardarIngrediente = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setError('');

    if (!formulario.nombre.trim()) {
      setError('El nombre del ingrediente es obligatorio.');
      return;
    }

    if (
      !Number.isFinite(formulario.precioExtra) ||
      formulario.precioExtra < 0
    ) {
      setError('El precio EXTRA debe ser un número mayor o igual a cero.');
      return;
    }

    try {
      setGuardando(true);

      const datos: IngredienteRequest = {
        nombre: formulario.nombre.trim(),
        descripcion: formulario.descripcion.trim(),
        activo: formulario.activo,
        precioExtra: Number(formulario.precioExtra.toFixed(2)),
      };

      if (ingredienteEditando !== null) {
        const actualizado = await ingredientService.actualizar(
          ingredienteEditando,
          datos,
        );

        setIngredientes((actuales) =>
          actuales.map((ingrediente) =>
            ingrediente.id === actualizado.id
              ? actualizado
              : ingrediente,
          ),
        );
      } else {
        const nuevo = await ingredientService.crear(datos);

        setIngredientes((actuales) => [nuevo, ...actuales]);
      }

      setModalAbierto(false);
      setIngredienteEditando(null);
      setFormulario(formularioInicial);
    } catch (err) {
      setError(obtenerMensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstado = async (ingrediente: Ingrediente) => {
    try {
      setError('');

      const datos: IngredienteRequest = {
        nombre: ingrediente.nombre,
        descripcion: ingrediente.descripcion || '',
        activo: !ingrediente.activo,
        precioExtra: Number(ingrediente.precioExtra),
      };

      const actualizado = await ingredientService.actualizar(
        ingrediente.id,
        datos,
      );

      setIngredientes((actuales) =>
        actuales.map((item) =>
          item.id === actualizado.id ? actualizado : item,
        ),
      );
    } catch (err) {
      setError(obtenerMensajeError(err));
    }
  };

  const eliminarIngrediente = async (ingrediente: Ingrediente) => {
    const confirmar = window.confirm(
      `¿Deseas eliminar el ingrediente "${ingrediente.nombre}"?`,
    );

    if (!confirmar) return;

    try {
      setError('');

      await ingredientService.eliminar(ingrediente.id);

      setIngredientes((actuales) =>
        actuales.filter((item) => item.id !== ingrediente.id),
      );
    } catch (err) {
      setError(obtenerMensajeError(err));
    }
  };

  return (
    <main className="ingredients-page">
      <header className="ingredients-header">
        <div>
          <h1>Ingredientes</h1>
          <p>
            Administra los ingredientes y configura sus precios EXTRA.
          </p>
        </div>

        <button
          className="ingredient-primary-button"
          onClick={abrirRegistro}
        >
          <Plus size={19} />
          Nuevo ingrediente
        </button>
      </header>

      <section className="ingredient-stats">
        <article className="ingredient-stat-card">
          <Leaf size={23} />
          <div>
            <span>Total de ingredientes</span>
            <strong>{ingredientes.length}</strong>
          </div>
        </article>

        <article className="ingredient-stat-card">
          <div className="ingredient-dot active" />
          <div>
            <span>Activos</span>
            <strong>{activos}</strong>
          </div>
        </article>

        <article className="ingredient-stat-card">
          <div className="ingredient-dot inactive" />
          <div>
            <span>Inactivos</span>
            <strong>{inactivos}</strong>
          </div>
        </article>

        <article className="ingredient-stat-card">
          <DollarSign size={23} />
          <div>
            <span>Suma de precios EXTRA activos</span>
            <strong>{formatoPrecio(totalPreciosExtra)}</strong>
          </div>
        </article>
      </section>

      <section className="ingredients-content">
        <div className="ingredients-toolbar">
          <div className="ingredient-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Buscar ingrediente..."
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
            />
          </div>

          <select
            value={filtro}
            onChange={(event) => setFiltro(event.target.value)}
          >
            <option value="TODOS">Todos los estados</option>
            <option value="ACTIVOS">Activos</option>
            <option value="INACTIVOS">Inactivos</option>
          </select>

          <button
            className="ingredient-refresh-button"
            onClick={cargarIngredientes}
            title="Actualizar ingredientes"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {error && !modalAbierto && (
          <div className="ingredient-error">
            {error}
            <button onClick={() => setError('')}>
              <X size={17} />
            </button>
          </div>
        )}

        {cargando ? (
          <div className="ingredient-empty">
            Cargando ingredientes...
          </div>
        ) : ingredientesFiltrados.length === 0 ? (
          <div className="ingredient-empty">
            <Leaf size={36} />
            <strong>No se encontraron ingredientes</strong>
            <span>
              Prueba cambiando los filtros o registra uno nuevo.
            </span>
          </div>
        ) : (
          <div className="ingredients-table-container">
            <table className="ingredients-table">
              <thead>
                <tr>
                  <th>Ingrediente</th>
                  <th>Descripción</th>
                  <th>Precio EXTRA</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {ingredientesFiltrados.map((ingrediente) => (
                  <tr key={ingrediente.id}>
                    <td>
                      <div className="ingredient-name-cell">
                        <strong>{ingrediente.nombre}</strong>
                      </div>
                    </td>

                    <td>
                      {ingrediente.descripcion || 'Sin descripción'}
                    </td>

                    <td className="ingredient-price">
                      {formatoPrecio(ingrediente.precioExtra)}
                    </td>

                    <td>
                      <span
                        className={`ingredient-status ${
                          ingrediente.activo
                            ? 'ingredient-active'
                            : 'ingredient-inactive'
                        }`}
                      >
                        {ingrediente.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>

                    <td>
                      <div className="ingredient-actions">
                        <button
                          title="Editar ingrediente"
                          onClick={() => abrirEdicion(ingrediente)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title={
                            ingrediente.activo
                              ? 'Desactivar ingrediente'
                              : 'Activar ingrediente'
                          }
                          onClick={() => cambiarEstado(ingrediente)}
                        >
                          <Power size={17} />
                        </button>

                        <button
                          className="ingredient-delete"
                          title="Eliminar ingrediente"
                          onClick={() => eliminarIngrediente(ingrediente)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <footer className="ingredients-footer">
          Mostrando {ingredientesFiltrados.length} de {ingredientes.length}{' '}
          ingredientes
        </footer>
      </section>

      {modalAbierto && (
        <div className="ingredient-modal-overlay">
          <section className="ingredient-modal">
            <header className="ingredient-modal-header">
              <div>
                <h2>
                  {ingredienteEditando !== null
                    ? 'Editar ingrediente'
                    : 'Registrar ingrediente'}
                </h2>

                <p>Configura los datos y el precio del ingrediente.</p>
              </div>

              <button onClick={cerrarModal} disabled={guardando}>
                <X size={21} />
              </button>
            </header>

            <form onSubmit={guardarIngrediente}>
              <label>
                Nombre del ingrediente
                <input
                  type="text"
                  value={formulario.nombre}
                  onChange={(event) =>
                    setFormulario((actual) => ({
                      ...actual,
                      nombre: event.target.value,
                    }))
                  }
                  maxLength={100}
                  required
                />
              </label>

              <label>
                Descripción
                <textarea
                  value={formulario.descripcion}
                  onChange={(event) =>
                    setFormulario((actual) => ({
                      ...actual,
                      descripcion: event.target.value,
                    }))
                  }
                  maxLength={250}
                  rows={3}
                />
              </label>

              <div className="ingredient-extra-section">
                <div className="ingredient-extra-heading">
                  <div>
                    <strong>Precio por ingrediente EXTRA</strong>
                    <span>
                      Importe adicional cuando se solicita como EXTRA.
                    </span>
                  </div>

                  <DollarSign size={22} />
                </div>

                <div className="ingredient-price-input">
                  <span>$</span>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formulario.precioExtra}
                    onChange={(event) =>
                      setFormulario((actual) => ({
                        ...actual,
                        precioExtra: Number(event.target.value),
                      }))
                    }
                    required
                  />

                  <span>MXN</span>
                </div>
              </div>

              <label className="ingredient-availability">
                <input
                  type="checkbox"
                  checked={formulario.activo}
                  onChange={(event) =>
                    setFormulario((actual) => ({
                      ...actual,
                      activo: event.target.checked,
                    }))
                  }
                />
                Ingrediente activo
              </label>

              {error && (
                <div className="ingredient-error">{error}</div>
              )}

              <footer className="ingredient-modal-actions">
                <button
                  type="button"
                  className="ingredient-cancel-button"
                  onClick={cerrarModal}
                  disabled={guardando}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="ingredient-primary-button"
                  disabled={guardando}
                >
                  {guardando
                    ? 'Guardando...'
                    : ingredienteEditando !== null
                      ? 'Guardar cambios'
                      : 'Registrar ingrediente'}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
