import { fakerES_MX as faker } from "@faker-js/faker";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

const seedMinimarket = async () => {
  const log = (tablaName, error) => {
    console.error(`Error en la tabla '${tablaName}': ${error.message}`);
    process.exit(1);
  };

  const mensaje = (msg) => console.log(msg);

  // --- 1. Categorías simplificadas ---
  const categorias = ['Alimentos', 'Bebidas', 'Higiene'].map(nombre => ({ nombre }));
  const { data: dataCategorias, error: errorCategorias } = await supabase.from('categorias').insert(categorias).select();
  if (errorCategorias) return log('categorias', errorCategorias);
  mensaje('✅ Categorías insertadas');

  // --- 2. Subcategorías ---
  const subcategorias = [];
  dataCategorias.forEach(cat => {
    for (let i = 0; i < 2; i++) {
      subcategorias.push({
        nombre: faker.commerce.department(),
        id_categoria: cat.id_categoria
      });
    }
  });
  const { data: dataSubcategorias, error: errorSubcategorias } = await supabase.from('subcategorias').insert(subcategorias).select();
  if (errorSubcategorias) return log('subcategorias', errorSubcategorias);
  mensaje('✅ Subcategorías insertadas');

  // --- 3. Productos ---
  const productos = [];
  for (let i = 0; i < 30; i++) {
    const categoria = faker.helpers.arrayElement(dataCategorias);
    const subcategoria = faker.helpers.arrayElement(dataSubcategorias.filter(s => s.id_categoria === categoria.id_categoria));
    productos.push({
      nombre: faker.commerce.productName(),
      id_categoria: categoria.id_categoria,
      id_subcategoria: subcategoria.id_subcategoria,
      cantidad: faker.number.int({ min: 5, max: 100 }),
      precio: parseFloat(faker.commerce.price(1, 50, 2)),
      estado: faker.helpers.arrayElement(['Activo', 'Inactivo'])
    });
  }
  const { data: dataProductos, error: errorProductos } = await supabase.from('productos').insert(productos).select();
  if (errorProductos) return log('productos', errorProductos);
  mensaje('✅ Productos insertados');

  // --- 4. Clientes ---
  const clientes = [];
  for (let i = 0; i < 20; i++) {
    clientes.push({
      nombre: faker.person.fullName(),
      direccion: faker.location.streetAddress(),
      telefono: faker.phone.number('##########').slice(0, 20),
      correo: faker.internet.email()
    });
  }
  const { data: dataClientes, error: errorClientes } = await supabase.from('clientes').insert(clientes).select();
  if (errorClientes) return log('clientes', errorClientes);
  mensaje('✅ Clientes insertados');

  // --- 5. Salidas y detalle_salida ---
  const salidas = [];
  const detalle_salida = [];

  for (let i = 0; i < 30; i++) {
    const cliente = faker.helpers.arrayElement(dataClientes);
    const fecha = faker.date.past();
    let total = 0;

    const numProductos = faker.number.int({ min: 1, max: 3 });
    const productosSeleccionados = faker.helpers.arrayElements(dataProductos, numProductos);

    productosSeleccionados.forEach(producto => {
      const cantidad = faker.number.int({ min: 1, max: Math.min(producto.cantidad, 5) });
      const subtotal = cantidad * producto.precio;
      total += subtotal;

      detalle_salida.push({
        id_salida: null,
        id_producto: producto.id_producto,
        cantidad,
        precio_unitario: producto.precio,
        subtotal
      });
    });

    salidas.push({
      id_cliente: cliente.id_cliente,
      fecha,
      total,
      estado: faker.helpers.arrayElement(['Pendiente', 'Completado'])
    });
  }

  const { data: dataSalidas, error: errorSalidas } = await supabase.from('salidas').insert(salidas).select();
  if (errorSalidas) return log('salidas', errorSalidas);
  mensaje('✅ Salidas insertadas');

  // Asociar id_salida en detalle_salida
  let index = 0;
  dataSalidas.forEach(salida => {
    const numProductos = detalle_salida.filter((_, i) => i >= index && i < index + 3).length;
    for (let j = 0; j < numProductos; j++) {
      detalle_salida[index + j].id_salida = salida.id_salida;
    }
    index += numProductos;
  });

  const { error: errorDetalle } = await supabase.from('detalle_salida').insert(detalle_salida);
  if (errorDetalle) return log('detalle_salida', errorDetalle);
  mensaje('✅ Detalle de salidas insertado');

  mensaje('🎉 Seed de minimarket completado correctamente');
};

seedMinimarket();
