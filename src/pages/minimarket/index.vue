<template>
  <div class="main-container">
    <header class="main-header">
      <h1 class="header-title">🛒 Minimarket - Pedido Delivery</h1>
      <button class="cart-button" @click="abrirHistorialPedidos">📦 Ver Pedido ({{ carrito.length }})</button>
    </header>

    <div class="content-grid">
      <div class="panel client-data-panel">
        <h2 class="panel-title">👤 Cliente</h2>

        <form @submit.prevent="buscarORegistrarCliente" class="form-group">
          <input v-model="cliente.nombre" type="text" placeholder="Nombre completo" class="input-field">
          <input v-model="cliente.correo" type="email" placeholder="Correo electrónico" class="input-field">
          <input v-model="cliente.telefono" type="text" placeholder="Teléfono" class="input-field">
          <input v-model="cliente.direccion" type="text" placeholder="Dirección (delivery)" class="input-field">

          <div style="display:flex; gap:8px;">
            <button type="button" @click="buscarClientePorCorreoOTelefono" class="submit-button" style="flex:1">
              Buscar Cliente
            </button>
            <button type="button" @click="registrarCliente" class="submit-button" style="flex:1">
              Registrar Cliente
            </button>
          </div>

          <p v-if="idCliente" class="text-cliente-registrado">✅ Cliente ID: {{ idCliente }} — {{ cliente.nombre }}</p>
        </form>
      </div>

      <div class="product-catalog-area">
        <h2 class="panel-title">🛍️ Catálogo</h2>

        <button class="submit-button" style="margin-bottom:12px;" @click="mostrarForm = !mostrarForm">
          {{ mostrarForm ? '✖ Cerrar formulario' : '➕ Agregar Producto' }}
        </button>

        <div v-if="mostrarForm" class="panel" style="margin-bottom:14px;">
          <h3 style="margin-bottom:10px; font-size:16px;">🆕 Registrar Nuevo Producto</h3>

          <input v-model="nuevoProducto.nombre" type="text" placeholder="Nombre del producto" class="input-field">
          <input v-model.number="nuevoProducto.precio" type="number" step="0.01" placeholder="Precio" class="input-field">
          <input v-model.number="nuevoProducto.cantidad" type="number" placeholder="Cantidad inicial" class="input-field">

          <select v-model="nuevoProducto.id_categoria" class="input-field">
            <option value="">Seleccione categoría</option>
            <option v-for="c in categorias" :key="c.id_categoria" :value="c.id_categoria">
              {{ c.nombre }}
            </option>
          </select>

          <select v-model="nuevoProducto.estado" class="input-field">
            <option value="Activo">Activo</option>
            <option value="Inactivo">Inactivo</option>
          </select>

          <div style="display:flex; gap:10px;">
            <button class="submit-button" @click="registrarProducto" style="flex:1">
              Guardar Producto
            </button>
            <button class="cancel-button" @click="cerrarForm" style="flex:1">
              Cancelar
            </button>
          </div>
        </div>

        <input v-model="filtro" type="text" placeholder="Buscar producto o categoría..." class="input-field search-bar">

        <div style="display:flex; gap:12px; margin-bottom:12px;">
          <select v-model="filtroEstado" class="input-field" style="max-width:180px;">
            <option value="">Todos</option>
            <option value="Activo">Activo</option>
            <option value="Inactivo">Inactivo</option>
          </select>

          <select v-model="filtroCategoria" class="input-field" style="max-width:220px;">
            <option value="">Todas las categorías</option>
            <option v-for="c in categorias" :key="c.id_categoria" :value="c.id_categoria">{{ c.nombre }}</option>
          </select>

          <button type="button" @click="cargarProductos" class="submit-button" style="width:140px;">Recargar</button>
        </div>

        <div class="product-grid">
          <div v-for="producto in productosFiltrados" :key="producto.id_producto"
               class="product-card"
               :class="{'active-card': producto.estado === 'Activo', 'inactive-card': producto.estado === 'Inactivo'}">

            <div class="product-info">
              <p class="product-name">{{ producto.nombre }}</p>
              <p class="product-status">{{ producto.estado === 'Activo' ? 'Disponible' : 'No disponible' }}</p>
              <p class="product-price">${{ Number(producto.precio).toFixed(2) }}</p>
              <p class="product-stock">Stock: {{ producto.cantidad }}</p>
              <p v-if="producto.categoria_nombre" style="font-size:13px;color:#666;">{{ producto.categoria_nombre }}</p>
            </div>

            <div style="display:flex; gap:8px; align-items:center; margin-top:8px;">
              <input type="number" min="1" v-model.number="cantidadesTmp[producto.id_producto]" class="input-field" style="width:90px;" />
              <button @click="agregarAlCarrito(producto)" :disabled="producto.estado !== 'Activo' || producto.cantidad === 0" class="add-to-cart-button">
                + Agregar
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="panel order-summary-panel">
        <h2 class="panel-title">📝 Pedido (Delivery)</h2>

        <ul class="order-list">
          <li v-for="item in carrito" :key="item.id_producto" class="order-item">
            <div style="display:flex; gap:8px; align-items:center;">
              <strong>{{ item.nombre }}</strong>
              <div>
                <button @click="cambiarCantidad(item, item.cantidad - 1)" class="add-to-cart-button" :disabled="item.cantidad <= 1">-</button>
                <span style="margin:0 8px;">{{ item.cantidad }}</span>
                <button @click="cambiarCantidad(item, item.cantidad + 1)" class="add-to-cart-button" :disabled="item.cantidad >= item.stock">+</button>
              </div>
              <button @click="removerItem(item)" style="margin-left:8px; background:#dc3545; color:white; border:none; padding:6px 8px; border-radius:6px;">Eliminar</button>
            </div>
            <span class="item-subtotal">${{ (item.precio * item.cantidad).toFixed(2) }}</span>
          </li>

          <li v-if="carrito.length === 0" class="empty-cart-message">
            Aún no hay productos en el pedido.
          </li>
        </ul>

        <div class="order-total">
          <span>Total:</span>
          <span class="total-amount">${{ totalPedido.toFixed(2) }}</span>
        </div>

        <button @click="finalizarPedido" :disabled="carrito.length === 0 || !idCliente" class="checkout-button">
          Finalizar Pedido (Delivery)
        </button>

        <p v-if="!idCliente" class="alerta-cliente">⚠️ Registra o busca el cliente para finalizar el pedido.</p>
      </div>

    </div>

    <div v-if="mostrarHistorialPedidos" class="modal-overlay">
      <div class="modal-content">
        <h2 class="panel-title">📋 Historial de Pedidos</h2>
        <p v-if="pedidosHistorial.length === 0" style="text-align:center; color:#666;">No hay pedidos registrados.</p>
        
        <div v-else class="historial-grid">
          <div v-for="pedido in pedidosHistorial" :key="pedido.id_salida" class="pedido-card">
            <div class="pedido-info">
              <strong>ID: #{{ pedido.id_salida }}</strong>
              <small>{{ new Date(pedido.fecha).toLocaleDateString() }}</small>
              <p>Total: **${{ pedido.total.toFixed(2) }}**</p>
              <p v-if="pedido.cliente_nombre">Cliente: {{ pedido.cliente_nombre }}</p>
            </div>
            
            <div class="pedido-acciones">
              <label :for="'estado-' + pedido.id_salida" style="font-size:12px; margin-bottom: 2px;">Estado:</label>
              <select 
                :id="'estado-' + pedido.id_salida"
                :value="pedido.estado"
                @change="event => actualizarEstadoPedido(pedido.id_salida, event.target.value)"
                class="input-field select-estado"
                :class="{'estado-pendiente': pedido.estado === 'Pendiente', 'estado-completado': pedido.estado === 'Completado', 'estado-cancelado': pedido.estado === 'Cancelado'}"
              >
                <option value="Pendiente">Pendiente</option>
                <option value="Completado">Completado</option>
                <option value="Cancelado">Cancelado</option>
              </select>
            </div>
          </div>
        </div>

        <button @click="mostrarHistorialPedidos = false" class="submit-button" style="margin-top:20px; width:100%; background:#007bff;">
          Cerrar
        </button>
      </div>
    </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { supabase } from '@/lib/supabaseClient'; // ajusta la ruta a tu cliente supabase

type ProductoDB = {
  id_producto: number;
  nombre: string;
  id_categoria?: number | null;
  id_subcategoria?: number | null;
  cantidad: number; // stock actual
  precio: number;
  estado: 'Activo' | 'Inactivo' | string;
  categoria_nombre?: string | null;
}

type ItemCarrito = {
  id_producto: number;
  nombre: string;
  precio: number;
  cantidad: number; // cantidad en el carrito
  stock: number;    // stock actual de la BD (para validar)
}

type Cliente = {
  nombre?: string;
  correo?: string;
  direccion?: string;
  telefono?: string;
}

// NUEVO TIPO para Pedidos del Historial
type PedidoHistorial = {
  id_salida: number;
  fecha: string;
  total: number;
  estado: 'Pendiente' | 'Completado' | 'Cancelado' | string;
  id_cliente: number;
  cliente_nombre?: string | null; // Añadido para mostrar el cliente
}

const productos = ref<ProductoDB[]>([]);
const categorias = ref<{id_categoria:number, nombre:string}[]>([]);
const carrito = ref<ItemCarrito[]>([]);
const cliente = ref<Cliente>({});
const idCliente = ref<number | null>(null);

const filtro = ref('');
const filtroEstado = ref('');
const filtroCategoria = ref<number | ''>('');
const cantidadesTmp = ref<Record<number, number>>({}); // para recoger cantidad antes de agregar

const totalPedido = computed(() => carrito.value.reduce((t, i) => t + (i.precio * i.cantidad), 0));

/* ========== NUEVO: estado formulario agregar producto ========== */
const mostrarForm = ref(false);
const nuevoProducto = ref({
  nombre: "",
  precio: 0,
  cantidad: 0,
  estado: "Activo",
  id_categoria: "" as number | string | null
});
/* =============================================================== */

/* ========== CAMBIO 3: NUEVOS REFS PARA HISTORIAL DE PEDIDOS ========== */
const mostrarHistorialPedidos = ref(false);
const pedidosHistorial = ref<PedidoHistorial[]>([]);
/* ====================================================================== */

onMounted(() => {
  cargarCategorias();
  cargarProductos();
});

/* ========== CARGA INICIAL ========== */
async function cargarCategorias() {
  const { data, error } = await supabase.from('categorias').select('id_categoria, nombre').order('nombre');
  if (!error && data) categorias.value = data;
}

async function cargarProductos() {
  const { data, error } = await supabase
    .from('productos')
    .select('id_producto, nombre, id_categoria, id_subcategoria, cantidad, precio, estado')
    .order('nombre');

  if (error) {
    console.error('Error cargando productos:', error);
    return;
  }
  const arr = (data || []) as ProductoDB[];
  const catMap = Object.fromEntries((categorias.value || []).map(c => [c.id_categoria, c.nombre]));
  for (const p of arr) {
    p.categoria_nombre = p.id_categoria ? catMap[p.id_categoria] ?? null : null;
    // inicializar cantidad temporaria si no existe
    if (!(p.id_producto in cantidadesTmp.value)) cantidadesTmp.value[p.id_producto] = 1;
  }
  productos.value = arr;
}

/* ========== NUEVOS MÉTODOS PARA HISTORIAL DE PEDIDOS ========== */

// Cargar pedidos (salidas) de la base de datos
async function cargarHistorialPedidos() {
  // Se obtiene la tabla de salidas y se hace JOIN (o 'select') con la tabla de clientes
  const { data, error } = await supabase
    .from('salidas')
    .select(`
      id_salida,
      fecha,
      total,
      estado,
      id_cliente,
      clientes (nombre)
    `)
    .order('fecha', { ascending: false }); // Mostrar los más nuevos primero

  if (error) {
    console.error('Error cargando historial de pedidos:', error);
    return alert('Error al cargar historial.');
  }
  
  // Mapear los datos para un formato más usable, extrayendo el nombre del cliente
  pedidosHistorial.value = (data || []).map((p: any) => ({
    id_salida: p.id_salida,
    fecha: p.fecha,
    total: p.total,
    estado: p.estado,
    id_cliente: p.id_cliente,
    cliente_nombre: p.clientes ? p.clientes.nombre : 'N/A'
  })) as PedidoHistorial[];
}

// Función que abre el modal y carga los pedidos
async function abrirHistorialPedidos() {
  await cargarHistorialPedidos();
  mostrarHistorialPedidos.value = true;
}

// Función para actualizar el estado del pedido
async function actualizarEstadoPedido(idSalida: number, nuevoEstado: string) {
  const { error } = await supabase
    .from('salidas')
    .update({ estado: nuevoEstado })
    .eq('id_salida', idSalida);

  if (error) {
    console.error('Error actualizando estado:', error);
    alert('Error al actualizar el estado del pedido.');
  } else {
    // Actualizar el estado en la lista local para que se refleje inmediatamente
    const pedido = pedidosHistorial.value.find(p => p.id_salida === idSalida);
    if (pedido) {
      pedido.estado = nuevoEstado;
      // Puedes comentar el alert si es muy molesto
      // alert(`Pedido #${idSalida} actualizado a: ${nuevoEstado}`);
    }
  }
}

/* ========== BUSCAR / REGISTRAR CLIENTE ========== */
async function buscarClientePorCorreoOTelefono() {
  if (!cliente.value.correo && !cliente.value.telefono) return alert('Ingresa correo o teléfono para buscar.');

  let query = supabase.from('clientes').select('id_cliente, nombre, correo, direccion, telefono').limit(1);
  if (cliente.value.correo) query = query.eq('correo', cliente.value.correo);
  if (cliente.value.telefono) query = query.eq('telefono', cliente.value.telefono);

  const { data, error } = await query;
  if (error) {
    console.error(error);
    return alert('Error al buscar cliente.');
  }
  if (data?.length) {
    idCliente.value = data[0].id_cliente;
    // rellenar datos locales
    cliente.value.nombre = data[0].nombre;
    cliente.value.correo = data[0].correo;
    cliente.value.direccion = data[0].direccion;
    cliente.value.telefono = data[0].telefono;
    alert('Cliente encontrado y cargado.');
  } else {
    alert('Cliente no encontrado. Puedes registrarlo.');
  }
}

// función que maneja el submit del formulario cliente (evita error por función faltante)
async function buscarORegistrarCliente() {
  // si hay correo o teléfono intenta buscar, si no intenta registrar (según lo que quieras)
  if (cliente.value.correo || cliente.value.telefono) {
    await buscarClientePorCorreoOTelefono();
  } else {
    await registrarCliente();
  }
}

async function registrarCliente() {
  if (!cliente.value.nombre || !cliente.value.correo || !cliente.value.direccion) {
    return alert('Completa nombre, correo y dirección.');
  }

  // Evitar duplicados por correo o teléfono
  const { data: existing } = await supabase.from('clientes').select('id_cliente').or(`correo.eq.${cliente.value.correo},telefono.eq.${cliente.value.telefono}`).limit(1);
  if (existing?.length) {
    idCliente.value = existing[0].id_cliente;
    alert('El cliente ya existe. Se ha cargado su ID.');
    return;
  }

  const { data, error } = await supabase.from('clientes').insert([cliente.value]).select('id_cliente').single();
  if (error) {
    console.error(error);
    return alert('Error al registrar cliente.');
  }
  idCliente.value = (data as any).id_cliente;
  alert('Cliente registrado con éxito.');
}

/* ========== CARRITO ========== */
function agregarAlCarrito(producto: ProductoDB) {
  const qty = Number(cantidadesTmp.value[producto.id_producto] || 1);
  if (!qty || qty < 1) return alert('Ingresa una cantidad válida.');

  // comprobar stock
  if (qty > producto.cantidad) return alert('No hay suficiente stock.');

  const idx = carrito.value.findIndex(i => i.id_producto === producto.id_producto);
  if (idx >= 0) {
    // sumar pero no superar stock
    const nuevo = carrito.value[idx].cantidad + qty;
    if (nuevo > producto.cantidad) return alert('No hay suficiente stock para agregar esa cantidad.');
    carrito.value[idx].cantidad = nuevo;
  } else {
    carrito.value.push({
      id_producto: producto.id_producto,
      nombre: producto.nombre,
      precio: Number(producto.precio),
      cantidad: qty,
      stock: producto.cantidad
    });
  }
  alert('Producto agregado al pedido.');
}

function cambiarCantidad(item: ItemCarrito, nuevaCantidad: number) {
  if (nuevaCantidad < 1) return;
  if (nuevaCantidad > item.stock) return alert('No hay suficiente stock.');
  const idx = carrito.value.findIndex(i => i.id_producto === item.id_producto);
  if (idx >= 0) carrito.value[idx].cantidad = nuevaCantidad;
}

function removerItem(item: ItemCarrito) {
  carrito.value = carrito.value.filter(i => i.id_producto !== item.id_producto);
}

/* ========== FILTRADO ========= */
const productosFiltrados = computed(() => {
  let arr = productos.value.slice();
  if (filtro.value) {
    const q = filtro.value.toLowerCase();
    arr = arr.filter(p => (p.nombre || '').toLowerCase().includes(q) || (p.categoria_nombre || '').toLowerCase().includes(q));
  }
  if (filtroEstado.value) arr = arr.filter(p => p.estado === filtroEstado.value);
  if (filtroCategoria.value) arr = arr.filter(p => p.id_categoria === Number(filtroCategoria.value));
  return arr;
});

/* ========== FINALIZAR PEDIDO ========== */
async function finalizarPedido() {
  if (!idCliente.value) return alert('Debes registrar o seleccionar un cliente.');
  if (!carrito.value.length) return alert('El carrito está vacío.');

  // Validar stock antes de enviar
  for (const item of carrito.value) {
    const prod = productos.value.find(p => p.id_producto === item.id_producto);
    if (!prod) return alert(`Producto ${item.nombre} no encontrado en el inventario.`);
    if (item.cantidad > prod.cantidad) return alert(`Stock insuficiente para ${item.nombre}.`);
  }

  // Preparar cabecera de salida
  const salida = {
    id_cliente: idCliente.value,
    fecha: new Date().toISOString(),
    total: totalPedido.value,
    estado: 'Pendiente' // Estado inicial como 'Pendiente'
  };

  // 1) Insertar salida
  const { data: salidaData, error: errorSalida } = await supabase.from('salidas').insert([salida]).select('id_salida').single();
  if (errorSalida || !salidaData) {
    console.error('Error creando salida:', errorSalida);
    return alert('Error al crear el pedido.');
  }
  const idSalida = (salidaData as any).id_salida;

  // 2) Insertar detalle_salida
  const detalles = carrito.value.map(it => ({
    id_salida: idSalida,
    id_producto: it.id_producto,
    cantidad: it.cantidad,
    precio_unitario: it.precio,
    subtotal: Number((it.precio * it.cantidad).toFixed(2))
  }));

  const { data: detalleInsert, error: errorDetalle } = await supabase.from('detalle_salida').insert(detalles);
  if (errorDetalle) {
    console.error('Error detalle_salida:', errorDetalle);
    // intentar eliminar la salida para rollback parcial
    await supabase.from('salidas').delete().eq('id_salida', idSalida);
    return alert('Error al guardar los detalles del pedido. Operación revertida.');
  }

  // 3) Actualizar stock en productos (decrementar)
  const updates = carrito.value.map(it => {
    const prod = productos.value.find(p => p.id_producto === it.id_producto);
    const stockActual = prod ? prod.cantidad : 0;
    const nuevoStock = stockActual - it.cantidad;
    return supabase.from('productos').update({ cantidad: nuevoStock }).eq('id_producto', it.id_producto);
  });

  const results = await Promise.all(updates);
  const anyError = results.find(r => (r as any).error);
  if (anyError) {
    console.error('Error actualizando stock:', results);
    return alert('Pedido creado, pero hubo un error actualizando el stock. Revisa la base de datos.');
  }

  // 4) Éxito
  alert('Pedido registrado correctamente. ID salida: ' + idSalida);
  carrito.value = [];
  await cargarProductos();
}

/* ========== NUEVO: registrar producto desde formulario ========== */
async function registrarProducto() {
  if (!nuevoProducto.value.nombre || !nuevoProducto.value.precio || nuevoProducto.value.cantidad === undefined) {
    return alert('Completa nombre, precio y cantidad del producto.');
  }

  const payload = {
    nombre: nuevoProducto.value.nombre,
    precio: Number(nuevoProducto.value.precio),
    cantidad: Number(nuevoProducto.value.cantidad),
    estado: nuevoProducto.value.estado || 'Activo',
    id_categoria: nuevoProducto.value.id_categoria || null
  };

  const { data, error } = await supabase.from('productos').insert([payload]).select().single();
  if (error) {
    console.error('Error al registrar producto:', error);
    return alert('Error al registrar producto.');
  }

  // Inicializar cantidad temporal para el nuevo producto para el input de cantidad
  if (data && (data as any).id_producto) {
    cantidadesTmp.value[(data as any).id_producto] = 1;
  }

  alert('Producto registrado con éxito.');
  // limpiar formulario
  nuevoProducto.value = {
    nombre: "",
    precio: 0,
    cantidad: 0,
    estado: "Activo",
    id_categoria: ""
  };
  mostrarForm.value = false;
  await cargarProductos();
}

function cerrarForm() {
  mostrarForm.value = false;
  nuevoProducto.value = {
    nombre: "",
    precio: 0,
    cantidad: 0,
    estado: "Activo",
    id_categoria: ""
  };
}

/* ========== UTILIDADES ADICIONALES (opcional) ========== */
async function limpiarDatos() {
  carrito.value = [];
  cliente.value = {};
  idCliente.value = null;
}
</script>

<style>
/* estilos compactos: copia los tuyos si ya los tienes en global */
body { background:#f2f4f7; margin:0; font-family: 'Segoe UI', sans-serif; }
.main-container { max-width:1200px; margin:auto; padding:20px; }
.main-header { display:flex; justify-content:space-between; align-items:center; background:white; padding:16px; border-radius:12px; box-shadow:0 4px 10px rgba(0,0,0,0.06); margin-bottom:18px; }
.header-title { font-size:22px; font-weight:700; }
.cart-button { background:#007bff;color:white;border:none;padding:8px 14px;border-radius:8px;cursor:pointer; }

.content-grid { display:grid; grid-template-columns: 1fr 2fr 1fr; gap:18px; }
.panel { background:white;padding:16px;border-radius:12px; box-shadow:0 4px 8px rgba(0,0,0,0.04); }
.panel-title { font-size:18px;margin-bottom:12px; font-weight:700; }

.input-field { width:100%; padding:10px; margin-bottom:10px; border-radius:8px; border:1px solid #ddd; font-size:14px; }
.submit-button { padding:10px;border-radius:8px;border:none;background:#28a745;color:white;cursor:pointer; }
.cancel-button { padding:10px;border-radius:8px;border:none;background:#dc3545;color:white;cursor:pointer; }
.product-grid { display:grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap:12px; }
.product-card { background:#fff; padding:12px; border-radius:10px; border:1px solid #eee; display:flex; flex-direction:column; justify-content:space-between; }
.active-card { border-left:6px solid #28a745; }
.inactive-card { border-left:6px solid #dc3545; opacity:0.7; }
.add-to-cart-button { background:#007bff;color:white;border:none;padding:8px 10px;border-radius:8px; cursor:pointer; }
.order-list { list-style:none;padding:0;margin:0; }
.order-item { display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid #eee; align-items:center; }
.empty-cart-message { padding:18px; text-align:center; color:#666; }
.order-total { display:flex; justify-content:space-between; margin-top:12px; font-weight:700; font-size:18px; }
.checkout-button { width:100%; padding:12px; background:#ff6600; color:white; border:none; border-radius:8px; cursor:pointer; margin-top:12px; }
.alerta-cliente { color:#dc3545; margin-top:8px; text-align:center; font-weight:700; }

/* --- NUEVOS ESTILOS PARA EL MODAL DE HISTORIAL --- */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 25px;
  border-radius: 12px;
  max-width: 90%;
  width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
}

.historial-grid {
    display: grid;
    gap: 15px;
    margin-top: 15px;
}

.pedido-card {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    border: 1px solid #ddd;
    border-radius: 8px;
    background: #f9f9f9;
}

.pedido-info strong {
    font-size: 16px;
    display: block;
    margin-bottom: 4px;
}
.pedido-info p {
    margin: 2px 0;
    font-size: 14px;
}

.pedido-acciones {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
}

.select-estado {
    padding: 8px 10px;
    border-radius: 6px;
    border: 2px solid;
    font-weight: bold;
    margin-top: 5px;
    width: 130px;
    margin-bottom: 0px !important; /* Sobreescribe el margen del input-field */
}

.estado-pendiente {
    border-color: #ffc107;
    background-color: #fff3cd;
    color: #856404;
}

.estado-completado {
    border-color: #28a745;
    background-color: #d4edda;
    color: #155724;
}

.estado-cancelado {
    border-color: #dc3545;
    background-color: #f8d7da;
    color: #721c24;
}
/* --- FIN NUEVOS ESTILOS --- */


/* responsive */
@media (max-width:1000px) { .content-grid { grid-template-columns:1fr; } }
@media (max-width:650px) { .pedido-card { flex-direction: column; align-items: flex-start; } .pedido-acciones { margin-top: 10px; align-items: flex-start; } }
</style>