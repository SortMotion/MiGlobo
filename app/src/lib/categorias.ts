export type Categoria = { id: string; nombre: string; emoji: string; color: string };

export const CATEGORIAS: Categoria[] = [
  { id: 'comida', nombre: 'Comida', emoji: '🌮', color: '#FFEDD5' },
  { id: 'postres', nombre: 'Postres y snacks', emoji: '🍪', color: '#FCE7F3' },
  { id: 'bebidas', nombre: 'Bebidas', emoji: '🧋', color: '#E0F2FE' },
  { id: 'ropa', nombre: 'Ropa', emoji: '👕', color: '#EDE9FE' },
  { id: 'accesorios', nombre: 'Accesorios', emoji: '💍', color: '#FEF9C3' },
  { id: 'papeleria', nombre: 'Papelería', emoji: '✏️', color: '#DCFCE7' },
  { id: 'tecnologia', nombre: 'Tecnología', emoji: '🔌', color: '#E2E8F0' },
  { id: 'servicios', nombre: 'Servicios', emoji: '🛠️', color: '#CCFBF1' },
  { id: 'otros', nombre: 'Otros', emoji: '🛍️', color: '#F3F4F6' },
];

export const categoria = (id?: string | null) => CATEGORIAS.find((c) => c.id === id) ?? CATEGORIAS[CATEGORIAS.length - 1];

export const METODOS_PAGO = [
  { id: 'efectivo', nombre: 'Efectivo', emoji: '💵' },
  { id: 'transferencia', nombre: 'Transferencia', emoji: '📲' },
  { id: 'tarjeta', nombre: 'Tarjeta', emoji: '💳' },
];
