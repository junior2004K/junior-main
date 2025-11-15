-- --- Eliminar tablas si existen ---
DROP TABLE IF EXISTS detalle_salida CASCADE;
DROP TABLE IF EXISTS salidas CASCADE;
DROP TABLE IF EXISTS productos CASCADE;
DROP TABLE IF EXISTS subcategorias CASCADE;
DROP TABLE IF EXISTS categorias CASCADE;
DROP TABLE IF EXISTS clientes CASCADE;

-- --- Crear tipos ENUM ---
DROP TYPE IF EXISTS estado_producto;
DROP TYPE IF EXISTS estado_salida;

CREATE TYPE estado_producto AS ENUM ('Activo', 'Inactivo');
CREATE TYPE estado_salida AS ENUM ('Pendiente', 'Completado');

-- --- Crear tablas ---
CREATE TABLE categorias (
  id_categoria integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  nombre varchar(50) NOT NULL
);

CREATE TABLE subcategorias (
  id_subcategoria integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  id_categoria integer REFERENCES categorias(id_categoria) ON DELETE CASCADE,
  nombre varchar(50) NOT NULL
);

CREATE TABLE productos (
  id_producto integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  nombre varchar(100) NOT NULL,
  id_categoria integer REFERENCES categorias(id_categoria) ON DELETE SET NULL,
  id_subcategoria integer REFERENCES subcategorias(id_subcategoria) ON DELETE SET NULL,
  cantidad integer DEFAULT 0,
  precio decimal(10,2),
  estado estado_producto DEFAULT 'Activo'
);

CREATE TABLE clientes (
  id_cliente integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  nombre varchar(100) NOT NULL,
  direccion varchar(150),
  telefono varchar(20),
  correo varchar(100)
);

CREATE TABLE salidas (
  id_salida integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  id_cliente integer REFERENCES clientes(id_cliente) ON DELETE SET NULL,
  fecha date NOT NULL,
  total decimal(10,2),
  estado estado_salida DEFAULT 'Pendiente'
);

CREATE TABLE detalle_salida (
  id_detalle integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  id_salida integer REFERENCES salidas(id_salida) ON DELETE CASCADE,
  id_producto integer REFERENCES productos(id_producto) ON DELETE SET NULL,
  cantidad integer NOT NULL,
  precio_unitario decimal(10,2),
  subtotal decimal(10,2)
);
