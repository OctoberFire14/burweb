import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Save,
  Settings2,
  Utensils,
  Sparkles,
  RefreshCw,
} from 'lucide-react';

import api from '../../services/api';
import categoriaOpcionService from '../../services/categoriaOpcionService';

import type {
  CategoriaOpcion,
  TipoOpcionCategoria,
} from '../../services/categoriaOpcionService';

import './Complementos.css';

interface Categoria {
  id: number;
  nombre: string;
  descripcion?: string;
  activa: boolean;
}

interface Ingrediente {
  id: number;
  nombre: string;
  descripcion?: string;
  activo: boolean;
  precioExtra: number;
}

interface OpcionTemporal {
  ingredienteId: number;
  ingredienteNombre: string;
  tipoOpcion: TipoOpcionCategoria;
  precioExtra: number;
}

export default function Complementos() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [ingredientes, setIngredientes] = useState<Ingrediente[]>([]);
  const [categoriaId, setCategoriaId] = useState<number | null>(null);

  const [opciones, setOpciones] = useState<OpcionTemporal[]>([]);
  const [ingredienteSeleccionado, setIngredienteSeleccionado] =
    useState('');

  const [tipoSeleccionado, setTipoSeleccionado] =
    useState<TipoOpcionCategoria>('AGREGAR');

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    cargarDatosIniciales();
  }, []);

  useEffect(() => {
    if (categoriaId !== null) {
      cargarOpciones(categoriaId);
    }
  }, [categoriaId]);

  const cargarDatosIniciales = async () => {
    try {
      setCargando(true);
      setError('');

      const [categoriasResponse, ingredientesResponse] =
        await Promise.all([
          api.get('/categorias'),
          api.get('/ingredientes/activos'),
        ]);

      const categoriasActivas = categoriasResponse.data.filter(
        (categoria: Categoria) => categoria.activa,
      );

      setCategorias(categoriasActivas);
      setIngredientes(ingredientesResponse.data);

      if (categoriasActivas.length > 0) {
        setCategoriaId(categoriasActivas[0].id);
      }
    } catch (err) {
      console.error(err);
      setError('No fue posible cargar las categorías y los ingredientes.');
    } finally {
      setCargando(false);
    }
  };

  const cargarOpciones = async (id: number) => {
    try {
      setError('');
      setMensaje('');

      const response = await categoriaOpcionService.listar(id);

      setOpciones(
        (response.opciones || []).map((opcion: CategoriaOpcion) => ({
          ingredienteId: opcion.ingredienteId,
          ingredienteNombre: opcion.ingredienteNombre,
          tipoOpcion: opcion.tipoOpcion,
          precioExtra: Number(opcion.precioExtra || 0),
        })),
      );
    } catch (err) {
      console.error(err);
      setError('No fue posible cargar las opciones de esta categoría.');
      setOpciones([]);
    }
  };

  const categoriaActual = categorias.find(
    (categoria) => categoria.id === categoriaId,
  );

  const ingredientesDisponibles = useMemo(() => {
    return ingredientes.filter((ingrediente) => {
      const yaExiste = opciones.some(
        (opcion) =>
          opcion.ingredienteId === ingrediente.id &&
          opcion.tipoOpcion === tipoSeleccionado,
      );

      return !yaExiste;
    });
  }, [ingredientes, opciones, tipoSeleccionado]);

  const complementos = opciones.filter(
    (opcion) => opcion.tipoOpcion === 'AGREGAR',
  );

  const extras = opciones.filter(
    (opcion) => opcion.tipoOpcion === 'EXTRA',
  );

  const agregarOpcion = () => {
    if (!ingredienteSeleccionado) return;

    const ingrediente = ingredientes.find(
      (item) => item.id === Number(ingredienteSeleccionado),
    );

    if (!ingrediente) return;

    const yaExiste = opciones.some(
      (opcion) =>
        opcion.ingredienteId === ingrediente.id &&
        opcion.tipoOpcion === tipoSeleccionado,
    );

    if (yaExiste) {
      setError('Este ingrediente ya está registrado en esta sección.');
      return;
    }

    setOpciones((actuales) => [
      ...actuales,
      {
        ingredienteId: ingrediente.id,
        ingredienteNombre: ingrediente.nombre,
        tipoOpcion: tipoSeleccionado,
        precioExtra: Number(ingrediente.precioExtra || 0),
      },
    ]);

    setIngredienteSeleccionado('');
    setError('');
    setMensaje('');
  };

  const eliminarOpcion = (
    ingredienteId: number,
    tipo: TipoOpcionCategoria,
  ) => {
    setOpciones((actuales) =>
      actuales.filter(
        (opcion) =>
          !(
            opcion.ingredienteId === ingredienteId &&
            opcion.tipoOpcion === tipo
          ),
      ),
    );

    setMensaje('');
  };

  const guardarCambios = async () => {
    if (categoriaId === null) return;

    try {
      setGuardando(true);
      setError('');
      setMensaje('');

      await categoriaOpcionService.actualizar(
        categoriaId,
        opciones.map((opcion) => ({
          ingredienteId: opcion.ingredienteId,
          tipoOpcion: opcion.tipoOpcion,
        })),
      );

      setMensaje('La configuración se guardó correctamente.');

      await cargarOpciones(categoriaId);
    } catch (err: any) {
      console.error(err);

      setError(
        err.response?.data?.mensaje ||
          err.response?.data?.message ||
          'No fue posible guardar la configuración.',
      );
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <div className="complementos-loading">
        <RefreshCw className="spin" size={28} />
        <p>Cargando configuración...</p>
      </div>
    );
  }

  return (
    <main className="complementos-page">
      <header className="complementos-header">
        <div>
          <span className="complementos-eyebrow">
            ADMINISTRACIÓN DEL CATÁLOGO
          </span>

          <h1>Complementos y extras</h1>

          <p>
            Personaliza las opciones disponibles para cada categoría de
            productos.
          </p>
        </div>

        <div className="complementos-header-icon">
          <Settings2 size={30} />
        </div>
      </header>

      {error && <div className="complementos-alert error">{error}</div>}
      {mensaje && (
        <div className="complementos-alert success">{mensaje}</div>
      )}

      {categorias.length === 0 ? (
        <section className="complementos-empty">
          <Utensils size={38} />
          <h2>No hay categorías disponibles</h2>
          <p>Primero necesitas registrar una categoría activa.</p>
        </section>
      ) : (
        <>
          <section className="categoria-selector">
            <div className="selector-heading">
              <div>
                <span className="section-kicker">CONFIGURACIÓN</span>
                <h2>Selecciona una categoría</h2>
              </div>
            </div>

            <div className="categoria-tabs">
              {categorias.map((categoria) => (
                <button
                  key={categoria.id}
                  type="button"
                  className={`categoria-tab ${
                    categoriaId === categoria.id ? 'active' : ''
                  }`}
                  onClick={() => setCategoriaId(categoria.id)}
                >
                  {categoria.nombre}
                </button>
              ))}
            </div>
          </section>

          <section className="complementos-summary">
            <div className="summary-icon">
              <Utensils size={23} />
            </div>

            <div>
              <span>CATEGORÍA ACTUAL</span>
              <h2>{categoriaActual?.nombre}</h2>
              <p>
                {complementos.length} complementos · {extras.length} extras
              </p>
            </div>
          </section>

          <section className="opcion-builder">
            <div className="builder-heading">
              <div>
                <span className="section-kicker">NUEVA OPCIÓN</span>
                <h2>Agregar ingrediente</h2>
              </div>
              <Plus size={23} />
            </div>

            <div className="builder-fields">
              <div className="builder-field">
                <label htmlFor="tipo-opcion">Tipo de opción</label>

                <select
                  id="tipo-opcion"
                  value={tipoSeleccionado}
                  onChange={(event) =>
                    setTipoSeleccionado(
                      event.target.value as TipoOpcionCategoria,
                    )
                  }
                >
                  <option value="AGREGAR">Complemento</option>
                  <option value="EXTRA">Extra con costo</option>
                </select>
              </div>

              <div className="builder-field ingredient-field">
                <label htmlFor="ingrediente">Ingrediente</label>

                <select
                  id="ingrediente"
                  value={ingredienteSeleccionado}
                  onChange={(event) =>
                    setIngredienteSeleccionado(event.target.value)
                  }
                >
                  <option value="">Selecciona un ingrediente</option>

                  {ingredientesDisponibles.map((ingrediente) => (
                    <option key={ingrediente.id} value={ingrediente.id}>
                      {ingrediente.nombre}
                      {tipoSeleccionado === 'EXTRA'
                        ? ` — $${Number(ingrediente.precioExtra || 0).toFixed(2)}`
                        : ''}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="add-option-button"
                onClick={agregarOpcion}
                disabled={!ingredienteSeleccionado}
              >
                <Plus size={18} />
                Agregar
              </button>
            </div>

            {ingredientesDisponibles.length === 0 && (
              <p className="builder-hint">
                No hay más ingredientes disponibles para este tipo de opción.
              </p>
            )}
          </section>

          <section className="opciones-grid">
            <div className="opciones-card">
              <div className="opciones-card-header">
                <div className="opciones-title-icon complementos-icon">
                  <Utensils size={21} />
                </div>

                <div>
                  <h3>Complementos</h3>
                  <p>Ingredientes que se pueden agregar al producto.</p>
                </div>

                <span className="opciones-count">
                  {complementos.length}
                </span>
              </div>

              <div className="opciones-list">
                {complementos.length === 0 ? (
                  <div className="opciones-empty">
                    No hay complementos configurados.
                  </div>
                ) : (
                  complementos.map((opcion) => (
                    <div
                      className="opcion-item"
                      key={`agregar-${opcion.ingredienteId}`}
                    >
                      <div className="opcion-item-info">
                        <span className="opcion-dot" />
                        <span>{opcion.ingredienteNombre}</span>
                      </div>

                      <button
                        type="button"
                        className="remove-option-button"
                        title="Eliminar complemento"
                        onClick={() =>
                          eliminarOpcion(
                            opcion.ingredienteId,
                            'AGREGAR',
                          )
                        }
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="opciones-card">
              <div className="opciones-card-header">
                <div className="opciones-title-icon extras-icon">
                  <Sparkles size={21} />
                </div>

                <div>
                  <h3>Extras</h3>
                  <p>Ingredientes adicionales que incrementan el precio.</p>
                </div>

                <span className="opciones-count">{extras.length}</span>
              </div>

              <div className="opciones-list">
                {extras.length === 0 ? (
                  <div className="opciones-empty">
                    No hay extras configurados.
                  </div>
                ) : (
                  extras.map((opcion) => (
                    <div
                      className="opcion-item"
                      key={`extra-${opcion.ingredienteId}`}
                    >
                      <div className="opcion-item-info">
                        <span className="opcion-dot extra-dot" />

                        <div className="opcion-name-price">
                          <span>{opcion.ingredienteNombre}</span>
                          <small>
                            +$
                            {Number(opcion.precioExtra || 0).toFixed(2)}
                          </small>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="remove-option-button"
                        title="Eliminar extra"
                        onClick={() =>
                          eliminarOpcion(opcion.ingredienteId, 'EXTRA')
                        }
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          <footer className="complementos-footer">
            <div>
              <strong>¿Todo listo?</strong>
              <p>
                Los cambios se aplicarán a los nuevos pedidos de esta
                categoría.
              </p>
            </div>

            <button
              type="button"
              className="save-options-button"
              onClick={guardarCambios}
              disabled={guardando}
            >
              {guardando ? (
                <RefreshCw size={18} className="spin" />
              ) : (
                <Save size={18} />
              )}

              {guardando ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </footer>
        </>
      )}
    </main>
  );
}