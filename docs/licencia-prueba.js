/* BORRADOR DE PRUEBA: usuario abierto, sin licencia.
 * Reemplaza a licencia.js solo en esta copia de prueba. La app entra directo
 * con el usuario "prueba" (la boleta de marca se guarda para ese usuario).
 * Al integrar en el servidor: volver a cargar licencia-config.js + licencia.js
 * en index.html (ver README) y borrar este archivo. */
(function (global) {
  const USUARIO = 'prueba';
  global.Licencia = {
    config: { sistema: 'guia_online', appNombre: 'Marcas para guía online' },
    iniciar: function () {},
    estadoActual: () => 'listo',
    core: { sesion: () => ({ usuario: USUARIO }) }
  };
})(typeof window !== 'undefined' ? window : globalThis);
