import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Save, Settings2, Utensils, Sparkles, RefreshCw, BookOpen } from 'lucide-react';
import api from '../../services/api';
import productService, { type Producto } from '../../services/productService';
import productoOpcionService, { type ProductoOpcion, type TipoOpcionProducto } from '../../services/productoOpcionService';
import './Complementos.css';

interface Ingrediente { id: number; nombre: string; descripcion?: string; activo: boolean; precioExtra: number; }
interface OpcionTemporal { ingredienteId: number; ingredienteNombre: string; tipoOpcion: TipoOpcionProducto; precioExtra: number; }

export default function Complementos() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [ingredientes, setIngredientes] = useState<Ingrediente[]>([]);
  const [productoId, setProductoId] = useState<number | null>(null);
  const [ingredientesBase, setIngredientesBase] = useState<Ingrediente[]>([]);
  const [opciones, setOpciones] = useState<OpcionTemporal[]>([]);
  const [ingredienteBaseSeleccionado, setIngredienteBaseSeleccionado] = useState('');
  const [ingredienteSeleccionado, setIngredienteSeleccionado] = useState('');
  const [tipoSeleccionado, setTipoSeleccionado] = useState<TipoOpcionProducto>('AGREGAR');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => { void cargarDatosIniciales(); }, []);
  useEffect(() => { if (productoId !== null) void cargarConfiguracion(productoId); }, [productoId]);

  const cargarDatosIniciales = async () => {
    try {
      setCargando(true); setError('');
      const [productosData, ingredientesResponse] = await Promise.all([
        productService.listar(), api.get<Ingrediente[]>('/ingredientes/activos'),
      ]);
      setProductos(productosData);
      setIngredientes(ingredientesResponse.data);
      if (productosData.length) setProductoId(productosData[0].id);
    } catch (e) { console.error(e); setError('No fue posible cargar los productos y los ingredientes.'); }
    finally { setCargando(false); }
  };

  const cargarConfiguracion = async (id: number) => {
    try {
      setError(''); setMensaje('');
      const [recetaResponse, opcionesResponse] = await Promise.all([
        api.get(`/productos/${id}/ingredientes`), productoOpcionService.listar(id),
      ]);
      setIngredientesBase(recetaResponse.data.ingredientes ?? []);
      setOpciones(opcionesResponse.map(o => ({ ingredienteId: o.ingredienteId, ingredienteNombre: o.ingredienteNombre, tipoOpcion: o.tipoOpcion, precioExtra: Number(o.precioExtra || 0) })));
    } catch (e) { console.error(e); setError('No fue posible cargar la configuración de este producto.'); setIngredientesBase([]); setOpciones([]); }
  };

  const productoActual = productos.find(p => p.id === productoId);
  const ingredientesBaseDisponibles = useMemo(() => ingredientes.filter(i => !ingredientesBase.some(b => b.id === i.id)), [ingredientes, ingredientesBase]);
  const ingredientesOpcionDisponibles = useMemo(() => ingredientes.filter(i => !opciones.some(o => o.ingredienteId === i.id && o.tipoOpcion === tipoSeleccionado)), [ingredientes, opciones, tipoSeleccionado]);
  const complementos = opciones.filter(o => o.tipoOpcion === 'AGREGAR');
  const extras = opciones.filter(o => o.tipoOpcion === 'EXTRA');

  const agregarIngredienteBase = () => {
    const ingrediente = ingredientes.find(i => i.id === Number(ingredienteBaseSeleccionado));
    if (!ingrediente) return;
    if (ingredientesBase.some(i => i.id === ingrediente.id)) { setError('Este ingrediente ya forma parte de la receta.'); return; }
    setIngredientesBase(actual => [...actual, ingrediente]); setIngredienteBaseSeleccionado(''); setError(''); setMensaje('');
  };
  const eliminarIngredienteBase = (id: number) => { setIngredientesBase(actual => actual.filter(i => i.id !== id)); setMensaje(''); };
  const agregarOpcion = () => {
    const ingrediente = ingredientes.find(i => i.id === Number(ingredienteSeleccionado));
    if (!ingrediente) return;
    if (opciones.some(o => o.ingredienteId === ingrediente.id && o.tipoOpcion === tipoSeleccionado)) { setError('Este ingrediente ya está agregado en esta sección.'); return; }
    setOpciones(actual => [...actual, { ingredienteId: ingrediente.id, ingredienteNombre: ingrediente.nombre, tipoOpcion: tipoSeleccionado, precioExtra: Number(ingrediente.precioExtra || 0) }]);
    setIngredienteSeleccionado(''); setError(''); setMensaje('');
  };
  const eliminarOpcion = (id: number, tipo: TipoOpcionProducto) => { setOpciones(actual => actual.filter(o => !(o.ingredienteId === id && o.tipoOpcion === tipo))); setMensaje(''); };

  const guardarCambios = async () => {
    if (productoId === null) return;
    try {
      setGuardando(true); setError(''); setMensaje('');
      await Promise.all([
        api.put(`/productos/${productoId}/ingredientes`, { ingredienteIds: ingredientesBase.map(i => i.id) }),
        productoOpcionService.actualizar(productoId, opciones.map(o => ({ ingredienteId: o.ingredienteId, tipoOpcion: o.tipoOpcion }))),
      ]);
      setMensaje('La receta, los complementos y los extras se guardaron correctamente.');
      await cargarConfiguracion(productoId);
    } catch (e: any) { console.error(e); setError(e.response?.data?.mensaje || e.response?.data?.message || 'No fue posible guardar la configuración.'); }
    finally { setGuardando(false); }
  };

  if (cargando) return <div className="complementos-loading"><RefreshCw className="spin" size={28}/><p>Cargando configuración...</p></div>;

  return <main className="complementos-page">
    <header className="complementos-header"><div><span className="complementos-eyebrow">ADMINISTRACIÓN DEL CATÁLOGO</span><h1>Ingredientes, complementos y extras</h1><p>Configura la receta y las opciones adicionales de cada producto.</p></div><div className="complementos-header-icon"><Settings2 size={30}/></div></header>
    {error && <div className="complementos-alert error">{error}</div>}{mensaje && <div className="complementos-alert success">{mensaje}</div>}
    {productos.length === 0 ? <section className="complementos-empty"><Utensils size={38}/><h2>No hay productos registrados</h2><p>Primero necesitas registrar un producto.</p></section> : <>
      <section className="categoria-selector"><div className="selector-heading"><div><span className="section-kicker">CONFIGURACIÓN POR PRODUCTO</span><h2>Selecciona un producto</h2></div></div>
        <div className="builder-field product-select"><label htmlFor="producto-config">Producto</label><select id="producto-config" value={productoId ?? ''} onChange={e => setProductoId(Number(e.target.value))}>{productos.map(p => <option key={p.id} value={p.id}>{p.nombre} — {p.categoriaNombre}</option>)}</select></div>
      </section>
      <section className="complementos-summary"><div className="summary-icon"><Utensils size={23}/></div><div><span>PRODUCTO ACTUAL</span><h2>{productoActual?.nombre}</h2><p>{ingredientesBase.length} ingredientes de receta · {complementos.length} complementos · {extras.length} extras</p></div></section>
      <section className="opciones-grid recipe-grid"><div className="opciones-card"><div className="opciones-card-header"><div className="opciones-title-icon complementos-icon"><BookOpen size={21}/></div><div><h3>Ingredientes de la receta</h3><p>Ingredientes predeterminados; quitarlos no reduce el precio.</p></div><span className="opciones-count">{ingredientesBase.length}</span></div>
        <div className="builder-fields recipe-builder"><div className="builder-field ingredient-field"><label htmlFor="ingrediente-base">Agregar a la receta</label><select id="ingrediente-base" value={ingredienteBaseSeleccionado} onChange={e => setIngredienteBaseSeleccionado(e.target.value)}><option value="">Selecciona un ingrediente</option>{ingredientesBaseDisponibles.map(i => <option key={i.id} value={i.id}>{i.nombre}</option>)}</select></div><button type="button" className="add-option-button" onClick={agregarIngredienteBase} disabled={!ingredienteBaseSeleccionado}><Plus size={18}/>Agregar</button></div>
        <div className="opciones-list">{ingredientesBase.length === 0 ? <div className="opciones-empty">No hay ingredientes en la receta.</div> : ingredientesBase.map(i => <div className="opcion-item" key={i.id}><div className="opcion-item-info"><span className="opcion-dot"/><span>{i.nombre}</span><small className="base-tag">Incluido</small></div><button type="button" className="remove-option-button" title="Quitar de receta" onClick={() => eliminarIngredienteBase(i.id)}><Trash2 size={17}/></button></div>)}</div>
      </div></section>
      <section className="opcion-builder"><div className="builder-heading"><div><span className="section-kicker">NUEVA OPCIÓN</span><h2>Configurar complemento o extra</h2></div><Plus size={23}/></div><div className="builder-fields"><div className="builder-field"><label htmlFor="tipo-opcion">Tipo de opción</label><select id="tipo-opcion" value={tipoSeleccionado} onChange={e => setTipoSeleccionado(e.target.value as TipoOpcionProducto)}><option value="AGREGAR">Complemento sin costo</option><option value="EXTRA">Extra con costo</option></select></div><div className="builder-field ingredient-field"><label htmlFor="ingrediente-opcion">Ingrediente</label><select id="ingrediente-opcion" value={ingredienteSeleccionado} onChange={e => setIngredienteSeleccionado(e.target.value)}><option value="">Selecciona un ingrediente</option>{ingredientesOpcionDisponibles.map(i => <option key={i.id} value={i.id}>{i.nombre}{tipoSeleccionado === 'EXTRA' ? ` — +$${Number(i.precioExtra || 0).toFixed(2)}` : ''}</option>)}</select></div><button type="button" className="add-option-button" onClick={agregarOpcion} disabled={!ingredienteSeleccionado}><Plus size={18}/>Agregar</button></div>
      <p className="builder-hint">Un ingrediente puede formar parte de la receta y también configurarse como extra. La duplicidad solo se evita dentro de la misma sección.</p></section>
      <section className="opciones-grid"><div className="opciones-card"><div className="opciones-card-header"><div className="opciones-title-icon complementos-icon"><Utensils size={21}/></div><div><h3>Complementos</h3><p>Opciones adicionales sin costo.</p></div><span className="opciones-count">{complementos.length}</span></div><div className="opciones-list">{complementos.length === 0 ? <div className="opciones-empty">No hay complementos configurados.</div> : complementos.map(o => <div className="opcion-item" key={`agregar-${o.ingredienteId}`}><div className="opcion-item-info"><span className="opcion-dot"/><span>{o.ingredienteNombre}</span></div><button type="button" className="remove-option-button" title="Eliminar complemento" onClick={() => eliminarOpcion(o.ingredienteId,'AGREGAR')}><Trash2 size={17}/></button></div>)}</div></div>
      <div className="opciones-card"><div className="opciones-card-header"><div className="opciones-title-icon extras-icon"><Sparkles size={21}/></div><div><h3>Extras</h3><p>Ingredientes adicionales que incrementan el precio.</p></div><span className="opciones-count">{extras.length}</span></div><div className="opciones-list">{extras.length === 0 ? <div className="opciones-empty">No hay extras configurados.</div> : extras.map(o => <div className="opcion-item" key={`extra-${o.ingredienteId}`}><div className="opcion-item-info"><span className="opcion-dot extra-dot"/><div className="opcion-name-price"><span>{o.ingredienteNombre}</span><small>+${o.precioExtra.toFixed(2)}</small></div></div><button type="button" className="remove-option-button" title="Eliminar extra" onClick={() => eliminarOpcion(o.ingredienteId,'EXTRA')}><Trash2 size={17}/></button></div>)}</div></div></section>
      <footer className="complementos-footer"><div><strong>¿Todo listo?</strong><p>Los cambios se aplicarán a los nuevos pedidos de este producto.</p></div><button type="button" className="save-options-button" onClick={guardarCambios} disabled={guardando}>{guardando ? <RefreshCw size={18} className="spin"/> : <Save size={18}/>} {guardando ? 'Guardando...' : 'Guardar cambios'}</button></footer>
    </>}
  </main>;
}
