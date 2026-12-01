export type Perfil = { id: string; nombre: string; carrera: string | null };

export type Tienda = {
  id: string;
  owner_id: string;
  nombre: string;
  descripcion: string | null;
  categoria: string;
  whatsapp: string | null;
  instagram: string | null;
  foto_url: string | null;
  pagos: string[];
  punto_habitual: string | null;
  horario: string | null;
  punto_actual: string | null;
  nota_ubicacion: string | null;
  en_campus_hasta: string | null;
  created_at: string;
};

export type Producto = {
  id: string;
  tienda_id: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  categoria: string;
  foto_url: string | null;
  stock: number | null;
  disponible: boolean;
  por_encargo: boolean;
  created_at: string;
};

export type ProductoConTienda = Producto & { tiendas: Tienda };

export type EstadoApartado = 'pendiente' | 'aceptado' | 'entregado' | 'cancelado';

export type Apartado = {
  id: string;
  producto_id: string;
  tienda_id: string;
  comprador_id: string;
  cantidad: number;
  nota: string | null;
  fecha_entrega: string | null;
  estado: EstadoApartado;
  created_at: string;
  productos: Pick<Producto, 'nombre' | 'precio' | 'foto_url' | 'categoria'> | null;
  tiendas: Pick<Tienda, 'id' | 'nombre' | 'whatsapp' | 'punto_actual' | 'punto_habitual' | 'en_campus_hasta'> | null;
  perfiles: Pick<Perfil, 'nombre' | 'carrera'> | null;
};

export type Resena = {
  id: string;
  tienda_id: string;
  autor_id: string;
  estrellas: number;
  comentario: string | null;
  created_at: string;
  updated_at: string;
  perfiles: Pick<Perfil, 'nombre' | 'carrera'> | null;
};

export type ProductoMasVisto = {
  producto_id: string;
  nombre: string;
  foto_url: string | null;
  visitas: number;
};

export type MetricasSemana = {
  visitas_tienda: number;
  visitas_productos: number;
  apartados_semana: number;
  unidades_semana: number;
  productos_mas_vistos: ProductoMasVisto[];
};
