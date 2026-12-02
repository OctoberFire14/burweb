
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Power,
  X,
  Package,
  RefreshCw,
} from 'lucide-react';

import api from '../services/api';
import productService, {
  type Producto,
  type ProductoRequest,
} from '../services/productService';

import './Products.css';

interface Categoria {
  id: number;
  nombre: string;
  descripcion?: string;
  activa: boolean;
}

const formularioInicial: ProductoRequest = {
  nombre: '',
  descripcion: '',
  precio: 0,
  disponible: true,
  categoriaId: 0,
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

export default function Products() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('TODAS');
  const [disponibilidadFiltro, setDisponibilidadFiltro] =
    useState('TODOS');

  const [formulario, setFormulario] =
    useState<ProductoRequest>(formularioInicial);

  const [productoEditando, setProductoEditando] =
    useState<number | null>(null);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');

      const [productosResponse, categoriasResponse] =
        await Promise.all([
          productService.listar(),
          api.get<Categoria[]>('/categorias'),
        ]);

      setProductos(productosResponse);
      setCategorias(categoriasResponse.data);
    } catch (err) {
      setError(obtenerMensajeError(err));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const productosFiltrados = useMemo(() => {
    return productos.filter((producto) => {
      const coincideBusqueda =
        producto.nombre.toLowerCase().includes(busqueda.toLowerCase());

      const coincideCategoria =
        categoriaFiltro === 'TODAS' ||
        producto.categoriaId.toString() === categoriaFiltro;

      const coincideDisponibilidad =
        disponibilidadFiltro === 'TODOS' ||
        (disponibilidadFiltro === 'DISPONIBLES'
          ? producto.disponible
          : !producto.disponible);

      return (
        coincideBusqueda &&
        coincideCategoria &&
        coincideDisponibilidad
      );
    });
  }, [productos, busqueda, categoriaFiltro, disponibilidadFiltro]);

  const abrirNuevo = () => {
    setFormulario({
      ...formularioInicial,
      categoriaId: categorias.find((categoria) => categoria.activa)?.id ?? 0,
    });
    setProductoEditando(null);
    setError('');
    setModalAbierto(true);
  };

  const abrirEdicion = (producto: Producto) => {
    setFormulario({
      nombre: producto.nombre,
      descripcion: producto.descripcion || '',
      precio: producto.precio,
      disponible: producto.disponible,
      categoriaId: producto.categoriaId,
    });

    setProductoEditando(producto.id);
    setError('');
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    if (guardando) return;

    setModalAbierto(false);
    setProductoEditando(null);
    setFormulario(formularioInicial);
  };

  const manejarCambio = (
    campo: keyof ProductoRequest,
    valor: string | number | boolean,
  ) => {
    setFormulario((actual) => ({
      ...actual,
      [campo]: valor,
    }));
  };

  const guardarProducto = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!formulario.nombre.trim()) {
      setError('El nombre del producto es obligatorio.');
      return;
    }

    if (formulario.precio < 0 || !Number.isFinite(formulario.precio)) {
      setError('El precio debe ser un número válido mayor o igual a cero.');
      return;
    }

    if (!formulario.categoriaId) {
      setError('Selecciona una categoría.');
      return;
    }

    const datos: ProductoRequest = {
      ...formulario,
      nombre: formulario.nombre.trim(),
      descripcion: formulario.descripcion.trim(),
      precio: Number(formulario.precio),
    };

    try {
      setGuardando(true);

      if (productoEditando !== null) {
        const actualizado = await productService.actualizar(
          productoEditando,
          datos,
        );

        setProductos((actuales) =>
          actuales.map((producto) =>
            producto.id === actualizado.id ? actualizado : producto,
          ),
        );
      } else {
        const nuevo = await productService.crear(datos);

        setProductos((actuales) => [nuevo, ...actuales]);
      }

      setModalAbierto(false);
      setProductoEditando(null);
      setFormulario(formularioInicial);
    } catch (err) {
      setError(obtenerMensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const cambiarDisponibilidad = async (producto: Producto) => {
    const datos: ProductoRequest = {
      nombre: producto.nombre,
      descripcion: producto.descripcion || '',
      precio: producto.precio,
      disponible: !producto.disponible,
      categoriaId: producto.categoriaId,
    };

    try {
      const actualizado = await productService.actualizar(
        producto.id,
        datos,
      );

      setProductos((actuales) =>
        actuales.map((item) =>
          item.id === actualizado.id ? actualizado : item,
        ),
      );
    } catch (err) {
      setError(obtenerMensajeError(err));
    }
  };

  const eliminarProducto = async (producto: Producto) => {
    const confirmar = window.confirm(
      `¿Estás seguro de eliminar "${producto.nombre}"?`,
    );

    if (!confirmar) return;

    try {
      await productService.eliminar(producto.id);

      setProductos((actuales) =>
        actuales.filter((item) => item.id !== producto.id),
      );
    } catch (err) {
      setError(obtenerMensajeError(err));
    }
  };

  const disponibles = productos.filter((p) => p.disponible).length;
  const noDisponibles = productos.length - disponibles;

  return (
    <main className="products-page">
      <header className="products-header">
        <div>
          <h1>Productos</h1>
          <p>Administra el catálogo de tu hamburguesería.</p>
        </div>

        <button className="product-primary-button" onClick={abrirNuevo}>
          <Plus size={19} />
          Nuevo producto
        </button>
      </header>

      <section className="product-stats">
        <article className="product-stat-card">
          <Package size={23} />
          <div>
            <span>Total de productos</span>
            <strong>{productos.length}</strong>
          </div>
        </article>

        <article className="product-stat-card">
          <div className="status-dot available" />
          <div>
            <span>Disponibles</span>
            <strong>{disponibles}</strong>
          </div>
        </article>

        <article className="product-stat-card">
          <div className="status-dot unavailable" />
          <div>
            <span>No disponibles</span>
            <strong>{noDisponibles}</strong>
          </div>
        </article>
      </section>

      <section className="products-content">
        <div className="products-toolbar">
          <div className="product-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Buscar producto..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <select
            value={categoriaFiltro}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
          >
            <option value="TODAS">Todas las categorías</option>
            {categorias.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.nombre}
              </option>
            ))}
          </select>

          <select
            value={disponibilidadFiltro}
            onChange={(e) => setDisponibilidadFiltro(e.target.value)}
          >
            <option value="TODOS">Todos los estados</option>
            <option value="DISPONIBLES">Disponibles</option>
            <option value="NO_DISPONIBLES">No disponibles</option>
          </select>

          <button
            className="product-refresh-button"
            onClick={cargarDatos}
            title="Actualizar catálogo"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {error && (
          <div className="product-error">
            <span>{error}</span>
            <button onClick={() => setError('')}>
              <X size={17} />
            </button>
          </div>
        )}

        {cargando ? (
          <div className="products-empty">
            Cargando productos...
          </div>
        ) : productosFiltrados.length === 0 ? (
          <div className="products-empty">
            <Package size={36} />
            <strong>No se encontraron productos</strong>
            <span>Prueba cambiando los filtros o registra uno nuevo.</span>
          </div>
        ) : (
          <div className="products-table-container">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Disponibilidad</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {productosFiltrados.map((producto) => (
                  <tr key={producto.id}>
                    <td>
                      <div className="product-name-cell">
                        <strong>{producto.nombre}</strong>
                        <span>
                          {producto.descripcion || 'Sin descripción'}
                        </span>
                      </div>
                    </td>

                    <td>{producto.categoriaNombre}</td>

                    <td className="product-price">
                      {Number(producto.precio).toLocaleString('es-MX', {
                        style: 'currency',
                        currency: 'MXN',
                      })}
                    </td>

                    <td>
                      <span
                        className={`product-status ${
                          producto.disponible ? 'is-available' : 'is-unavailable'
                        }`}
                      >
                        {producto.disponible
                          ? 'Disponible'
                          : 'No disponible'}
                      </span>
                    </td>

                    <td>
                      <div className="product-actions">
                        <button
                          title="Editar producto"
                          onClick={() => abrirEdicion(producto)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title={
                            producto.disponible
                              ? 'Desactivar'
                              : 'Activar'
                          }
                          onClick={() => cambiarDisponibilidad(producto)}
                        >
                          <Power size={17} />
                        </button>

                        <button
                          className="delete-action"
                          title="Eliminar producto"
                          onClick={() => eliminarProducto(producto)}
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

        <footer className="products-footer">
          Mostrando {productosFiltrados.length} de {productos.length} productos
        </footer>
      </section>

      {modalAbierto && (
        <div className="product-modal-overlay">
          <section className="product-modal">
            <header className="product-modal-header">
              <div>
                <h2>
                  {productoEditando !== null
                    ? 'Editar producto'
                    : 'Registrar producto'}
                </h2>
                <p>Completa la información del producto.</p>
              </div>

              <button onClick={cerrarModal} disabled={guardando}>
                <X size={21} />
              </button>
            </header>

            <form onSubmit={guardarProducto}>
              <label>
                Nombre del producto
                <input
                  type="text"
                  value={formulario.nombre}
                  onChange={(e) =>
                    manejarCambio('nombre', e.target.value)
                  }
                  maxLength={100}
                  required
                />
              </label>

              <label>
                Descripción
                <textarea
                  value={formulario.descripcion}
                  onChange={(e) =>
                    manejarCambio('descripcion', e.target.value)
                  }
                  maxLength={250}
                  rows={3}
                />
              </label>

              <div className="product-form-row">
                <label>
                  Precio
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formulario.precio}
                    onChange={(e) =>
                      manejarCambio('precio', Number(e.target.value))
                    }
                    required
                  />
                </label>

                <label>
                  Categoría
                  <select
                    value={formulario.categoriaId}
                    onChange={(e) =>
                      manejarCambio('categoriaId', Number(e.target.value))
                    }
                    required
                  >
                    <option value={0}>Seleccionar</option>
                    {categorias
                      .filter((categoria) => categoria.activa)
                      .map((categoria) => (
                        <option key={categoria.id} value={categoria.id}>
                          {categoria.nombre}
                        </option>
                      ))}
                  </select>
                </label>
              </div>

              <label className="product-availability-control">
                <input
                  type="checkbox"
                  checked={formulario.disponible}
                  onChange={(e) =>
                    manejarCambio('disponible', e.target.checked)
                  }
                />
                Producto disponible para venta
              </label>

              {error && <div className="product-error">{error}</div>}

              <footer className="product-modal-actions">
                <button
                  type="button"
                  className="product-cancel-button"
                  onClick={cerrarModal}
                  disabled={guardando}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="product-primary-button"
                  disabled={guardando}
                >
                  {guardando
                    ? 'Guardando...'
                    : productoEditando !== null
                      ? 'Guardar cambios'
                      : 'Registrar producto'}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
