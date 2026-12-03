import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Power,
  X,
  Tags,
  RefreshCw,
  Settings2,
  Save,
  Leaf,
} from 'lucide-react';

import categoryService, {
  type Categoria,
  type CategoriaRequest,
} from '../../services/categoryService';

import ingredientService, {
  type Ingrediente,
} from '../../services/ingredientService';

import categoriaOpcionService, {
  type CategoriaOpcionRequest,
  type TipoOpcionCategoria,
} from '../../services/categoriaOpcionService';

import './Categories.css';

const formularioInicial: CategoriaRequest = {
  nombre: '',
  descripcion: '',
  activa: true,
};

function mensajeError(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  ) {
    const response = (
      error as {
        response?: {
          data?: { message?: string; mensaje?: string };
        };
      }
    ).response;

    return (
      response?.data?.mensaje ||
      response?.data?.message ||
      'Ocurrió un error en la operación.'
    );
  }

  return 'No fue posible conectar con el servidor.';
}

function formatoPrecio(precio: number | null | undefined): string {
  return Number(precio ?? 0).toLocaleString('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });
}

export default function Categories() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('TODAS');

  const [formulario, setFormulario] =
    useState<CategoriaRequest>(formularioInicial);

  const [categoriaEditando, setCategoriaEditando] =
    useState<number | null>(null);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  // Configuración de ingredientes por categoría.
  const [modalOpcionesAbierto, setModalOpcionesAbierto] = useState(false);
  const [categoriaOpciones, setCategoriaOpciones] =
    useState<Categoria | null>(null);

  const [ingredientes, setIngredientes] = useState<Ingrediente[]>([]);

  const [configuracion, setConfiguracion] =
    useState<Record<number, TipoOpcionCategoria | ''>>({});

  const [cargandoOpciones, setCargandoOpciones] = useState(false);
  const [errorOpciones, setErrorOpciones] = useState('');
  const [busquedaIngrediente, setBusquedaIngrediente] = useState('');

  const cargarCategorias = async () => {
    try {
      setCargando(true);
      setError('');

      const datos = await categoryService.listar();
      setCategorias(datos);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarCategorias();
  }, []);

  const categoriasFiltradas = useMemo(() => {
    return categorias.filter((categoria) => {
      const coincideNombre = categoria.nombre
        .toLowerCase()
        .includes(busqueda.toLowerCase());

      const coincideEstado =
        filtro === 'TODAS' ||
        (filtro === 'ACTIVAS' && categoria.activa) ||
        (filtro === 'INACTIVAS' && !categoria.activa);

      return coincideNombre && coincideEstado;
    });
  }, [categorias, busqueda, filtro]);

  const activas = categorias.filter((categoria) => categoria.activa).length;
  const inactivas = categorias.length - activas;

  const abrirRegistro = () => {
    setFormulario(formularioInicial);
    setCategoriaEditando(null);
    setError('');
    setModalAbierto(true);
  };

  const abrirEdicion = (categoria: Categoria) => {
    setFormulario({
      nombre: categoria.nombre,
      descripcion: categoria.descripcion || '',
      activa: categoria.activa,
    });

    setCategoriaEditando(categoria.id);
    setError('');
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    if (guardando) return;

    setModalAbierto(false);
    setCategoriaEditando(null);
    setFormulario(formularioInicial);
  };

  const guardarCategoria = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setError('');

    if (!formulario.nombre.trim()) {
      setError('El nombre de la categoría es obligatorio.');
      return;
    }

    try {
      setGuardando(true);

      const datos: CategoriaRequest = {
        ...formulario,
        nombre: formulario.nombre.trim(),
        descripcion: formulario.descripcion.trim(),
      };

      if (categoriaEditando !== null) {
        const actualizada = await categoryService.actualizar(
          categoriaEditando,
          datos,
        );

        setCategorias((actuales) =>
          actuales.map((categoria) =>
            categoria.id === actualizada.id ? actualizada : categoria,
          ),
        );
      } else {
        const nueva = await categoryService.crear(datos);

        setCategorias((actuales) => [nueva, ...actuales]);
      }

      setModalAbierto(false);
      setCategoriaEditando(null);
      setFormulario(formularioInicial);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstado = async (categoria: Categoria) => {
    try {
      setError('');

      const datos: CategoriaRequest = {
        nombre: categoria.nombre,
        descripcion: categoria.descripcion || '',
        activa: !categoria.activa,
      };

      const actualizada = await categoryService.actualizar(
        categoria.id,
        datos,
      );

      setCategorias((actuales) =>
        actuales.map((item) =>
          item.id === actualizada.id ? actualizada : item,
        ),
      );
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  const eliminarCategoria = async (categoria: Categoria) => {
    const confirmar = window.confirm(
      `¿Deseas eliminar la categoría "${categoria.nombre}"?`,
    );

    if (!confirmar) return;

    try {
      setError('');

      await categoryService.eliminar(categoria.id);

      setCategorias((actuales) =>
        actuales.filter((item) => item.id !== categoria.id),
      );
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  // Abre la configuración de ingredientes de una categoría.
  const abrirConfiguracionOpciones = async (categoria: Categoria) => {
    setCategoriaOpciones(categoria);
    setModalOpcionesAbierto(true);
    setCargandoOpciones(true);
    setErrorOpciones('');
    setBusquedaIngrediente('');
    setConfiguracion({});

    try {
      const [todosIngredientes, opcionesGuardadas] = await Promise.all([
        ingredientService.listar(),
        categoriaOpcionService.listar(categoria.id),
      ]);

      setIngredientes(todosIngredientes);

      const ingredientesActivos = new Set(
        todosIngredientes
          .filter((ingrediente) => ingrediente.activo)
          .map((ingrediente) => ingrediente.id),
      );

      const mapa: Record<number, TipoOpcionCategoria | ''> = {};

      opcionesGuardadas.forEach((opcion) => {
        if (ingredientesActivos.has(opcion.ingredienteId)) {
          mapa[opcion.ingredienteId] = opcion.tipoOpcion;
        }
      });

      setConfiguracion(mapa);
    } catch (err) {
      setErrorOpciones(mensajeError(err));
    } finally {
      setCargandoOpciones(false);
    }
  };

  const cerrarConfiguracionOpciones = () => {
    if (guardando) return;

    setModalOpcionesAbierto(false);
    setCategoriaOpciones(null);
    setConfiguracion({});
    setErrorOpciones('');
    setBusquedaIngrediente('');
  };

  const cambiarTipoOpcion = (
    ingredienteId: number,
    tipo: TipoOpcionCategoria | '',
  ) => {
    setConfiguracion((actual) => ({
      ...actual,
      [ingredienteId]: tipo,
    }));
  };

  const guardarOpciones = async () => {
    if (!categoriaOpciones) return;

    setErrorOpciones('');

    // Solo se envían ingredientes activos.
    const ingredientesActivos = new Set(
      ingredientes
        .filter((ingrediente) => ingrediente.activo)
        .map((ingrediente) => ingrediente.id),
    );

    const opciones: CategoriaOpcionRequest[] = Object.entries(
      configuracion,
    )
      .filter(
        ([ingredienteId, tipo]) =>
          tipo !== '' && ingredientesActivos.has(Number(ingredienteId)),
      )
      .map(([ingredienteId, tipo]) => ({
        ingredienteId: Number(ingredienteId),
        tipoOpcion: tipo as TipoOpcionCategoria,
      }));

    // Validación preventiva para evitar enviar extras sin precio.
    const extrasSinPrecio = ingredientes.filter(
      (ingrediente) =>
        ingrediente.activo &&
        configuracion[ingrediente.id] === 'EXTRA' &&
        (ingrediente.precioExtra === null ||
          ingrediente.precioExtra === undefined),
    );

    if (extrasSinPrecio.length > 0) {
      setErrorOpciones(
        `Configura un precio EXTRA para: ${extrasSinPrecio
          .map((ingrediente) => ingrediente.nombre)
          .join(', ')}.`,
      );

      return;
    }

    try {
      setGuardando(true);

      const respuesta = await categoriaOpcionService.actualizar(
        categoriaOpciones.id,
        opciones,
      );

      const nuevaConfiguracion: Record<
        number,
        TipoOpcionCategoria | ''
      > = {};

      respuesta.forEach((opcion) => {
        nuevaConfiguracion[opcion.ingredienteId] = opcion.tipoOpcion;
      });

      setConfiguracion(nuevaConfiguracion);

      // Cerramos directamente después de confirmar el guardado.
      // No usamos cerrarConfiguracionOpciones porque guardando sigue activo.
      setModalOpcionesAbierto(false);
      setCategoriaOpciones(null);
      setConfiguracion({});
      setErrorOpciones('');
      setBusquedaIngrediente('');

      window.alert(
        'Las opciones de la categoría se guardaron correctamente.',
      );
    } catch (err) {
      setErrorOpciones(mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const ingredientesFiltrados = useMemo(() => {
    return ingredientes.filter((ingrediente) =>
      ingrediente.nombre
        .toLowerCase()
        .includes(busquedaIngrediente.toLowerCase()),
    );
  }, [ingredientes, busquedaIngrediente]);

  const totalConfigurados = Object.values(configuracion).filter(
    (tipo) => tipo !== '',
  ).length;

  return (
    <main className="categories-page">
      <header className="categories-header">
        <div>
          <h1>Categorías</h1>
          <p>Organiza los productos de tu hamburguesería.</p>
        </div>

        <button
          className="category-primary-button"
          onClick={abrirRegistro}
        >
          <Plus size={19} />
          Nueva categoría
        </button>
      </header>

      <section className="category-stats">
        <article className="category-stat-card">
          <Tags size={23} />
          <div>
            <span>Total de categorías</span>
            <strong>{categorias.length}</strong>
          </div>
        </article>

        <article className="category-stat-card">
          <div className="category-dot active" />
          <div>
            <span>Activas</span>
            <strong>{activas}</strong>
          </div>
        </article>

        <article className="category-stat-card">
          <div className="category-dot inactive" />
          <div>
            <span>Inactivas</span>
            <strong>{inactivas}</strong>
          </div>
        </article>
      </section>

      <section className="categories-content">
        <div className="categories-toolbar">
          <div className="category-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Buscar categoría..."
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
            />
          </div>

          <select
            value={filtro}
            onChange={(event) => setFiltro(event.target.value)}
          >
            <option value="TODAS">Todos los estados</option>
            <option value="ACTIVAS">Activas</option>
            <option value="INACTIVAS">Inactivas</option>
          </select>

          <button
            className="category-refresh-button"
            onClick={cargarCategorias}
            title="Actualizar categorías"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {error && !modalAbierto && !modalOpcionesAbierto && (
          <div className="category-error">
            {error}
            <button onClick={() => setError('')}>
              <X size={17} />
            </button>
          </div>
        )}

        {cargando ? (
          <div className="category-empty">Cargando categorías...</div>
        ) : categoriasFiltradas.length === 0 ? (
          <div className="category-empty">
            <Tags size={36} />
            <strong>No se encontraron categorías</strong>
            <span>
              Prueba cambiando los filtros o registra una nueva.
            </span>
          </div>
        ) : (
          <div className="categories-table-container">
            <table className="categories-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {categoriasFiltradas.map((categoria) => (
                  <tr key={categoria.id}>
                    <td>
                      <div className="category-name-cell">
                        <strong>{categoria.nombre}</strong>
                      </div>
                    </td>

                    <td>
                      {categoria.descripcion || 'Sin descripción'}
                    </td>

                    <td>
                      <span
                        className={`category-status ${
                          categoria.activa
                            ? 'category-active'
                            : 'category-inactive'
                        }`}
                      >
                        {categoria.activa ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>

                    <td>
                      <div className="category-actions">
                        <button
                          title="Configurar ingredientes"
                          className="category-options-action"
                          onClick={() =>
                            abrirConfiguracionOpciones(categoria)
                          }
                        >
                          <Settings2 size={17} />
                        </button>

                        <button
                          title="Editar categoría"
                          onClick={() => abrirEdicion(categoria)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title={
                            categoria.activa
                              ? 'Desactivar categoría'
                              : 'Activar categoría'
                          }
                          onClick={() => cambiarEstado(categoria)}
                        >
                          <Power size={17} />
                        </button>

                        <button
                          className="category-delete"
                          title="Eliminar categoría"
                          onClick={() => eliminarCategoria(categoria)}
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

        <footer className="categories-footer">
          Mostrando {categoriasFiltradas.length} de {categorias.length}{' '}
          categorías
        </footer>
      </section>

      {/* Modal de registro y edición de categorías */}
      {modalAbierto && (
        <div className="category-modal-overlay">
          <section className="category-modal">
            <header className="category-modal-header">
              <div>
                <h2>
                  {categoriaEditando !== null
                    ? 'Editar categoría'
                    : 'Registrar categoría'}
                </h2>
                <p>Completa la información de la categoría.</p>
              </div>

              <button onClick={cerrarModal} disabled={guardando}>
                <X size={21} />
              </button>
            </header>

            <form onSubmit={guardarCategoria}>
              <label>
                Nombre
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
                  rows={4}
                />
              </label>

              <label className="category-availability">
                <input
                  type="checkbox"
                  checked={formulario.activa}
                  onChange={(event) =>
                    setFormulario((actual) => ({
                      ...actual,
                      activa: event.target.checked,
                    }))
                  }
                />
                Categoría activa
              </label>

              {error && <div className="category-error">{error}</div>}

              <footer className="category-modal-actions">
                <button
                  type="button"
                  className="category-cancel-button"
                  onClick={cerrarModal}
                  disabled={guardando}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="category-primary-button"
                  disabled={guardando}
                >
                  {guardando
                    ? 'Guardando...'
                    : categoriaEditando !== null
                      ? 'Guardar cambios'
                      : 'Registrar categoría'}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {/* Modal de configuración de ingredientes por categoría */}
      {modalOpcionesAbierto && (
        <div className="category-modal-overlay">
          <section className="category-options-modal">
            <header className="category-modal-header">
              <div>
                <span className="category-options-eyebrow">
                  CONFIGURACIÓN DE PRODUCTOS
                </span>

                <h2>Ingredientes de {categoriaOpciones?.nombre}</h2>

                <p>
                  Define qué ingredientes pueden ofrecerse en esta categoría.
                </p>
              </div>

              <button
                onClick={cerrarConfiguracionOpciones}
                disabled={guardando}
                title="Cerrar"
              >
                <X size={21} />
              </button>
            </header>

            {errorOpciones && (
              <div className="category-error">
                {errorOpciones}
                <button onClick={() => setErrorOpciones('')}>
                  <X size={17} />
                </button>
              </div>
            )}

            {cargandoOpciones ? (
              <div className="category-options-loading">
                <RefreshCw size={22} />
                Cargando ingredientes y configuración...
              </div>
            ) : (
              <>
                <div className="category-options-summary">
                  <div>
                    <Leaf size={19} />
                    <span>
                      <strong>
                        {ingredientes.filter((i) => i.activo).length}
                      </strong>
                      ingredientes activos
                    </span>
                  </div>

                  <div>
                    <Settings2 size={19} />
                    <span>
                      <strong>{totalConfigurados}</strong>
                      opciones configuradas
                    </span>
                  </div>
                </div>

                <div className="category-options-toolbar">
                  <div className="category-search">
                    <Search size={18} />

                    <input
                      type="text"
                      placeholder="Buscar ingrediente..."
                      value={busquedaIngrediente}
                      onChange={(event) =>
                        setBusquedaIngrediente(event.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="category-options-list">
                  {ingredientesFiltrados.length === 0 ? (
                    <div className="category-empty">
                      No se encontraron ingredientes.
                    </div>
                  ) : (
                    ingredientesFiltrados.map((ingrediente) => {
                      const tipo = configuracion[ingrediente.id] ?? '';

                      return (
                        <article
                          className={`category-option-row ${
                            !ingrediente.activo ? 'is-disabled' : ''
                          }`}
                          key={ingrediente.id}
                        >
                          <div className="category-option-info">
                            <div className="category-option-icon">
                              <Leaf size={18} />
                            </div>

                            <div>
                              <strong>{ingrediente.nombre}</strong>
                              <span>
                                {ingrediente.activo
                                  ? ingrediente.descripcion || 'Sin descripción'
                                  : 'Ingrediente inactivo'}
                              </span>
                            </div>
                          </div>

                          <div className="category-option-control">
                            {tipo === 'EXTRA' && (
                              <span className="category-option-price">
                                {formatoPrecio(ingrediente.precioExtra)}
                              </span>
                            )}

                            <select
                              value={tipo}
                              disabled={!ingrediente.activo || guardando}
                              onChange={(event) =>
                                cambiarTipoOpcion(
                                  ingrediente.id,
                                  event.target.value as
                                    | TipoOpcionCategoria
                                    | '',
                                )
                              }
                            >
                              <option value="">No disponible</option>
                              <option value="AGREGAR">Complemento</option>
                              <option value="EXTRA">Extra</option>
                            </select>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>

                <div className="category-options-legend">
                  <div>
                    <span className="category-legend-dot agregar" />
                    <span>
                      <strong>Complemento:</strong> ingrediente que el cliente
                      puede agregar.
                    </span>
                  </div>

                  <div>
                    <span className="category-legend-dot extra" />
                    <span>
                      <strong>Extra:</strong> ingrediente con costo adicional.
                    </span>
                  </div>
                </div>
              </>
            )}

            <footer className="category-modal-actions">
              <button
                type="button"
                className="category-cancel-button"
                onClick={cerrarConfiguracionOpciones}
                disabled={guardando}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="category-primary-button"
                onClick={guardarOpciones}
                disabled={guardando || cargandoOpciones}
              >
                <Save size={17} />
                {guardando ? 'Guardando...' : 'Guardar configuración'}
              </button>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
}