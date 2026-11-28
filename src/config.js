// Datos de la inmobiliaria. Cambiá acá y listo (un solo lugar para todo el sitio).
export const sitio = {
  nombre: 'Gabriela Turco Servicios Inmobiliarios',
  titular: 'Gabriela Turco',
  matricula: 'CPI 6976',
  slogan: 'Tu aliado de confianza en el mercado inmobiliario de La Puerta y Río Primero.',
  telefono: '+54 9 3575 40-1660',
  whatsapp: '5493575401660', // formato wa.me: sin +, sin espacios
  email: 'turcogabriela489@gmail.com',
  direccion: 'Junín 632, La Puerta, Río Primero, Córdoba',
  mapaOficina: 'https://www.google.com/maps?q=Jun%C3%ADn%20632%2C%20La%20Puerta%2C%20C%C3%B3rdoba&output=embed',
  instagram: 'https://www.instagram.com/inmo_gt/',
  tiktok: '',
};

// Cloudinary (plan gratis). Cloud name: Dashboard de Cloudinary.
// Upload preset: Settings > Upload > Add upload preset > Signing mode "Unsigned".
// Son datos públicos (no son secretos), por eso pueden ir acá.
export const cloudinary = {
  cloudName: import.meta.env.PUBLIC_CLOUDINARY_CLOUD_NAME || 'ypgvgn3r',
  uploadPreset: import.meta.env.PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'inmo-gt',
};
