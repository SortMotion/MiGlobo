import { Linking } from 'react-native';

import type { Tienda } from './tipos';

export const precio = (n: number) => `$${Number(n).toLocaleString('es-MX', { maximumFractionDigits: 2 })}`;

export const enCampus = (t: Pick<Tienda, 'en_campus_hasta'>) =>
  !!t.en_campus_hasta && new Date(t.en_campus_hasta).getTime() > Date.now();

export const hora = (iso: string) =>
  new Date(iso).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' });

export const haceCuanto = (iso: string) => {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return 'ahora';
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  return new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
};

// Deja solo dígitos y agrega lada de México si escribieron 10 dígitos.
export const limpiarWhatsapp = (texto: string) => {
  const d = texto.replace(/\D/g, '');
  if (d.length === 10) return `52${d}`;
  return d;
};

export const abrirWhatsapp = (numero: string, mensaje: string) =>
  Linking.openURL(`https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`);

export const abrirInstagram = (usuario: string) =>
  Linking.openURL(`https://instagram.com/${usuario.replace(/^@/, '')}`);
