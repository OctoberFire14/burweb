import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Search,
  ClipboardList,
  CheckCircle2,
  X,
} from 'lucide-react';

import pedidoService, {
  type ProductoPedido,
  type IngredientePedido,
  type FormaPago,
  type TipoModificacion,
  type ModificacionPedido,
} from '../../services/pedidoService';

import categoriaOpcionService from '../../services/categoriaOpcionService';

import type {
  CategoriaOpcion,
  TipoOpcionCategoria,
} from '../../services/categoriaOpcionService';

import { useAuth } from '../../context/AuthContext';
import './NuevoPedido.css';

interface DetalleCarrito {
  clave: number;
  producto: ProductoPedido;
  cantidad: number;
  terminoCoccion: string;
  indicaciones: string;
  ingredientesReceta: IngredientePedido[];
  opcionesCategoria: CategoriaOpcion[];
  modificaciones: ModificacionPedido[];
}

const moneda = (cantidad: number) =>
  cantidad.toLocaleString('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });

export default function NuevoPedido() {
  const navigate = useNavigate();
  const { usuario } = useAuth();

  const [productos, setProductos] = useState<ProductoPedido[]>([]);
  const [carrito, setCarrito] = useState<DetalleCarrito[]>([]);

  const [formaPago, setFormaPago] = useState<FormaPago>('EFECTIVO');
  const [busqueda, setBusqueda] = useState('');

  const [cargando, setCargando] = useState(true);
  const [registrando, setRegistrando] = useState(false);
  const [agregandoProducto, setAgregandoProducto] = useState<number | null>(
    null,
  );

  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    const cargarCatalogo = async () => {
      try {
        setCargando(true);

        const productosData =
          await pedidoService.obtenerProductosDisponibles();

        setProductos(productosData);
      } catch (err) {
        console.error(err);
        setError('No fue posible cargar el catálogo de productos.');
      } finally {
        setCargando(false);
      }
    };

    cargarCatalogo();
  }, []);

  const productosFiltrados = useMemo(() => {
    return productos.filter((producto) =>
      producto.nombre.toLowerCase().includes(busqueda.toLowerCase()),
    );
  }, [productos, busqueda]);

  const agregarProducto = async (producto: ProductoPedido) => {
    try {
      setError('');
      setMensaje('');
      setAgregandoProducto(producto.id);

      if (!producto.categoriaId) {
        throw new Error(
          `El producto ${producto.nombre} no tiene una categoría válida.`,
        );
      }

      const [receta, configuracion] = await Promise.all([
        pedidoService.obtenerIngredientesProducto(producto.id),
        categoriaOpcionService.listar(producto.categoriaId),
      ]);

      const nuevoDetalle: DetalleCarrito = {
        clave: Date.now() + Math.random(),
        producto,
        cantidad: 1,
        terminoCoccion: '',
        indicaciones: '',
        ingredientesReceta: receta.ingredientes ?? [],
        opcionesCategoria: configuracion,
        modificaciones: [],
      };

      setCarrito((actual) => [...actual, nuevoDetalle]);
    } catch (err: any) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          err.message ||
          `No fue posible configurar ${producto.nombre}.`,
      );
    } finally {
      setAgregandoProducto(null);
    }
  };

  const actualizarDetalle = (
    clave: number,
    cambios: Partial<DetalleCarrito>,
  ) => {
    setCarrito((actual) =>
      actual.map((detalle) =>
        detalle.clave === clave ? { ...detalle, ...cambios } : detalle,
      ),
    );
  };

  const cambiarCantidad = (clave: number, cantidad: number) => {
    if (cantidad < 1 || cantidad > 99) return;

    actualizarDetalle(clave, { cantidad });
  };

  const eliminarDetalle = (clave: number) => {
    setCarrito((actual) =>
      actual.filter((detalle) => detalle.clave !== clave),
    );
  };

  const alternarModificacion = (
    detalle: DetalleCarrito,
    ingredienteId: number,
    tipo: TipoModificacion,
  ) => {
    // QUITAR solo puede aplicarse a ingredientes de la receta.
    if (tipo === 'QUITAR') {
      const perteneceAReceta = detalle.ingredientesReceta.some(
        (ingrediente) => ingrediente.id === ingredienteId,
      );

      if (!perteneceAReceta) return;
    }

    // AGREGAR y EXTRA deben estar configurados para la categoría.
    if (tipo === 'AGREGAR' || tipo === 'EXTRA') {
      const tipoOpcion: TipoOpcionCategoria = tipo;

      const permitido = detalle.opcionesCategoria.some(
        (opcion) =>
          opcion.ingredienteId === ingredienteId &&
          opcion.tipoOpcion === tipoOpcion &&
          opcion.activo,
      );

      if (!permitido) return;
    }

    const existe = detalle.modificaciones.some(
      (modificacion) =>
        modificacion.ingredienteId === ingredienteId &&
        modificacion.tipoModificacion === tipo,
    );

    const modificaciones = existe
      ? detalle.modificaciones.filter(
          (modificacion) =>
            !(
              modificacion.ingredienteId === ingredienteId &&
              modificacion.tipoModificacion === tipo
            ),
        )
      : [
          // Un ingrediente no puede tener dos modificaciones simultáneas.
          ...detalle.modificaciones.filter(
            (modificacion) => modificacion.ingredienteId !== ingredienteId,
          ),
          { ingredienteId, tipoModificacion: tipo },
        ];

    actualizarDetalle(detalle.clave, { modificaciones });
  };

  const obtenerSubtotal = (detalle: DetalleCarrito) => {
    const precioExtras = detalle.modificaciones
      .filter((modificacion) => modificacion.tipoModificacion === 'EXTRA')
      .reduce((total, modificacion) => {
        const opcion = detalle.opcionesCategoria.find(
          (item) =>
            item.ingredienteId === modificacion.ingredienteId &&
            item.tipoOpcion === 'EXTRA' &&
            item.activo,
        );

        return total + Number(opcion?.precioExtra ?? 0);
      }, 0);

    return (
      (Number(detalle.producto.precio) + precioExtras) * detalle.cantidad
    );
  };

  const totalEstimado = carrito.reduce(
    (total, detalle) => total + obtenerSubtotal(detalle),
    0,
  );

  const registrarPedido = async () => {
    if (!usuario?.id) {
      setError('No se pudo identificar al administrador autenticado.');
      return;
    }

    if (carrito.length === 0) {
      setError('Agrega al menos un producto al pedido.');
      return;
    }

    try {
      setRegistrando(true);
      setError('');
      setMensaje('');

      const request = {
        usuarioAdminId: usuario.id,
        formaPago,
        detalles: carrito.map((detalle) => ({
          productoId: detalle.producto.id,
          cantidad: detalle.cantidad,
          terminoCoccion: detalle.terminoCoccion.trim() || undefined,
          indicaciones: detalle.indicaciones.trim() || undefined,
          modificaciones: detalle.modificaciones,
        })),
      };

      const respuesta = await pedidoService.registrar(request);

      setMensaje(
        respuesta?.folio
          ? `Pedido ${respuesta.folio} registrado correctamente.`
          : 'Pedido registrado correctamente.',
      );

      setCarrito([]);
      setFormaPago('EFECTIVO');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error(err);

      const mensajeServidor =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'No fue posible registrar el pedido.';

      setError(mensajeServidor);
    } finally {
      setRegistrando(false);
    }
  };

  if (cargando) {
    return <div className="nuevo-pedido-loading">Cargando catálogo...</div>;
  }

  return (
    <div className="nuevo-pedido">
      <header className="nuevo-pedido-header">
        <div>
          <h1>Nuevo pedido</h1>
          <p>Selecciona los productos y configura el pedido.</p>
        </div>

        <button
          className="btn-volver"
          onClick={() => navigate('/admin/pedidos')}
        >
          <ClipboardList size={18} />
          Ver pedidos
        </button>
      </header>

      {error && (
        <div className="pedido-alerta pedido-alerta-error">
          <X size={18} />
          {error}
          <button onClick={() => setError('')} aria-label="Cerrar">
            <X size={16} />
          </button>
        </div>
      )}

      {mensaje && (
        <div className="pedido-alerta pedido-alerta-success">
          <CheckCircle2 size={18} />
          {mensaje}
          <button onClick={() => setMensaje('')} aria-label="Cerrar">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="nuevo-pedido-layout">
        <section className="catalogo-section">
          <div className="seccion-titulo">
            <h2>Productos disponibles</h2>
            <span>{productosFiltrados.length} productos</span>
          </div>

          <div className="buscador-productos">
            <Search size={19} />
            <input
              type="text"
              placeholder="Buscar producto..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <div className="productos-grid">
            {productosFiltrados.map((producto) => (
              <article className="producto-pedido-card" key={producto.id}>
                <div className="producto-pedido-info">
                  <span className="producto-categoria">
                    {producto.categoriaNombre}
                  </span>

                  <h3>{producto.nombre}</h3>

                  <p>{producto.descripcion || 'Sin descripción'}</p>
                </div>

                <div className="producto-pedido-footer">
                  <strong>{moneda(Number(producto.precio))}</strong>

                  <button
                    onClick={() => agregarProducto(producto)}
                    disabled={agregandoProducto === producto.id}
                  >
                    <Plus size={17} />
                    {agregandoProducto === producto.id
                      ? 'Cargando...'
                      : 'Agregar'}
                  </button>
                </div>
              </article>
            ))}

            {productosFiltrados.length === 0 && (
              <div className="catalogo-vacio">
                No se encontraron productos.
              </div>
            )}
          </div>
        </section>

        <aside className="carrito-section">
          <div className="carrito-titulo">
            <div>
              <ShoppingCart size={21} />
              <h2>Pedido actual</h2>
            </div>

            <span>{carrito.length}</span>
          </div>

          {carrito.length === 0 ? (
            <div className="carrito-vacio">
              <ShoppingCart size={42} />
              <p>Tu pedido está vacío.</p>
              <span>Agrega productos del catálogo.</span>
            </div>
          ) : (
            <div className="carrito-detalles">
              {carrito.map((detalle, index) => {
                const ingredientesQuitados = detalle.modificaciones
                  .filter((item) => item.tipoModificacion === 'QUITAR')
                  .map((item) => item.ingredienteId);

                const complementosSeleccionados = detalle.modificaciones
                  .filter((item) => item.tipoModificacion === 'AGREGAR')
                  .map((item) => item.ingredienteId);

                const extrasSeleccionados = detalle.modificaciones
                  .filter((item) => item.tipoModificacion === 'EXTRA')
                  .map((item) => item.ingredienteId);

                const complementos = detalle.opcionesCategoria.filter(
                  (opcion) =>
                    opcion.tipoOpcion === 'AGREGAR' && opcion.activo,
                );

                const extras = detalle.opcionesCategoria.filter(
                  (opcion) => opcion.tipoOpcion === 'EXTRA' && opcion.activo,
                );

                return (
                  <article className="detalle-carrito" key={detalle.clave}>
                    <div className="detalle-carrito-header">
                      <div>
                        <span className="detalle-numero">
                          Producto {index + 1}
                        </span>

                        <h3>{detalle.producto.nombre}</h3>

                        <small>{detalle.producto.categoriaNombre}</small>
                      </div>

                      <button
                        className="btn-eliminar"
                        onClick={() => eliminarDetalle(detalle.clave)}
                        title="Eliminar producto"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <div className="cantidad-control">
                      <span>Cantidad</span>

                      <div>
                        <button
                          onClick={() =>
                            cambiarCantidad(
                              detalle.clave,
                              detalle.cantidad - 1,
                            )
                          }
                          disabled={detalle.cantidad <= 1}
                        >
                          <Minus size={15} />
                        </button>

                        <strong>{detalle.cantidad}</strong>

                        <button
                          onClick={() =>
                            cambiarCantidad(
                              detalle.clave,
                              detalle.cantidad + 1,
                            )
                          }
                          disabled={detalle.cantidad >= 99}
                        >
                          <Plus size={15} />
                        </button>
                      </div>
                    </div>

                    <div className="modificaciones-section">
                      <h4>Ingredientes de la receta</h4>

                      {detalle.ingredientesReceta.length === 0 ? (
                        <p className="sin-ingredientes">
                          Este producto no tiene ingredientes asociados.
                        </p>
                      ) : (
                        detalle.ingredientesReceta.map((ingrediente) => {
                          const quitado = ingredientesQuitados.includes(
                            ingrediente.id,
                          );

                          return (
                            <label
                              className={`ingrediente-opcion ${
                                quitado ? 'ingrediente-quitado' : ''
                              }`}
                              key={ingrediente.id}
                            >
                              <input
                                type="checkbox"
                                checked={quitado}
                                onChange={() =>
                                  alternarModificacion(
                                    detalle,
                                    ingrediente.id,
                                    'QUITAR',
                                  )
                                }
                              />

                              <span>Sin {ingrediente.nombre}</span>
                            </label>
                          );
                        })
                      )}
                    </div>

                    <div className="modificaciones-section">
                      <h4>Complementos</h4>

                      {complementos.length === 0 ? (
                        <p className="sin-ingredientes">
                          Esta categoría no tiene complementos configurados.
                        </p>
                      ) : (
                        complementos.map((opcion) => {
                          const seleccionado =
                            complementosSeleccionados.includes(
                              opcion.ingredienteId,
                            );

                          return (
                            <label
                              className="ingrediente-opcion"
                              key={opcion.ingredienteId}
                            >
                              <input
                                type="checkbox"
                                checked={seleccionado}
                                onChange={() =>
                                  alternarModificacion(
                                    detalle,
                                    opcion.ingredienteId,
                                    'AGREGAR',
                                  )
                                }
                              />

                              <span>{opcion.ingredienteNombre}</span>
                            </label>
                          );
                        })
                      )}
                    </div>

                    <div className="modificaciones-section">
                      <h4>Extras</h4>

                      {extras.length === 0 ? (
                        <p className="sin-ingredientes">
                          Esta categoría no tiene extras configurados.
                        </p>
                      ) : (
                        extras.map((opcion) => {
                          const seleccionado = extrasSeleccionados.includes(
                            opcion.ingredienteId,
                          );

                          return (
                            <label
                              className="ingrediente-opcion"
                              key={opcion.ingredienteId}
                            >
                              <input
                                type="checkbox"
                                checked={seleccionado}
                                onChange={() =>
                                  alternarModificacion(
                                    detalle,
                                    opcion.ingredienteId,
                                    'EXTRA',
                                  )
                                }
                              />

                              <span>{opcion.ingredienteNombre}</span>

                              <small>
                                +{moneda(Number(opcion.precioExtra || 0))}
                              </small>
                            </label>
                          );
                        })
                      )}
                    </div>

                    <div className="detalle-campo">
                      <label htmlFor={`termino-${detalle.clave}`}>
                        Término de cocción (opcional)
                      </label>

                      <input
                        id={`termino-${detalle.clave}`}
                        type="text"
                        maxLength={30}
                        placeholder="Ej. Término medio"
                        value={detalle.terminoCoccion}
                        onChange={(e) =>
                          actualizarDetalle(detalle.clave, {
                            terminoCoccion: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="detalle-campo">
                      <label htmlFor={`indicaciones-${detalle.clave}`}>
                        Indicaciones especiales
                      </label>

                      <textarea
                        id={`indicaciones-${detalle.clave}`}
                        placeholder="Ej. Sin salsa, cortar a la mitad..."
                        value={detalle.indicaciones}
                        onChange={(e) =>
                          actualizarDetalle(detalle.clave, {
                            indicaciones: e.target.value,
                          })
                        }
                        rows={2}
                      />
                    </div>

                    <div className="detalle-subtotal">
                      <span>Subtotal estimado</span>
                      <strong>{moneda(obtenerSubtotal(detalle))}</strong>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="carrito-resumen">
            <label htmlFor="forma-pago">Forma de pago</label>

            <select
              id="forma-pago"
              value={formaPago}
              onChange={(e) => setFormaPago(e.target.value as FormaPago)}
            >
              <option value="EFECTIVO">Efectivo</option>
              <option value="TARJETA">Tarjeta</option>
              <option value="TRANSFERENCIA">Transferencia</option>
            </select>

            <div className="total-pedido">
              <span>Total estimado</span>
              <strong>{moneda(totalEstimado)}</strong>
            </div>

            <button
              className="btn-registrar-pedido"
              onClick={registrarPedido}
              disabled={carrito.length === 0 || registrando}
            >
              {registrando ? 'Registrando...' : 'Confirmar pedido'}
            </button>

            <p className="nota-total">
              El total definitivo será calculado y validado por el servidor.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}