# Marcas para guía online (GO2 / GO1) — BORRADOR DE PRUEBA

Copia de prueba basada en la app "Marcas para guía" (GE2). No reemplaza a esa app:
usa su propia base de datos en el teléfono (`marcas-guia-online`) y sus propias claves.

## Cómo probarla
Subí esta carpeta a un repositorio nuevo de GitHub y activá GitHub Pages sobre la carpeta `docs`.
Abrí la página en el celular o en la computadora. **No pide usuario ni licencia**: entra directo
con un usuario abierto ("prueba").

## Qué hace
- **Boleta de marca (marca dominante):** se carga una sola vez y queda guardada en el teléfono.
  Va sola en el recuadro grande del frente de cada guía nueva. Se cambia desde la pantalla de
  inicio ("Cambiar marca dominante") o tocando su recuadro en el documento.
- **Tipo de guía:** al crear una guía se elige **GO2** o **GO1**.
  (La GO1 todavía usa las mismas casillas que la GO2: falta calibrar su formulario.)
- **Marcas complementarias:** las primeras 12 van al frente; desde la 13 se agrega el anexo
  (24 marcas por anexo). Cada marca se ajusta al tamaño calibrado de su casilla.
- **Documento (un solo PDF):** frente ×4, hoja 5 (comprobante, sin marcas) y cada anexo ×4.
  - La **hoja 5** se puede quitar o volver a poner (interruptor en la pantalla del documento,
    y al crear la guía). Al elegir GO1 viene apagada.
  - **Copiar hojas** agrega copias extra; **Deshacer copias** vuelve al armado normal.
  - En el **anexo**, las casillas que no se usan salen anuladas con una **X** (también en la vista previa).
- **PDF de marcas:** medida exacta de cada hoja (frente y hoja 5: 612×1000 pt; anexo: 612×1008 pt),
  solo con las marcas, para estampar encima de la guía en blanco en Estampado Pro.
  Nombre del archivo: `marcas_GO2_...pdf` o `marcas_GO1_...pdf`.

## Datos para Estampado Pro
El PDF lleva estos datos guardados adentro (propiedades del documento):
- Asunto (`Subject`): `GO2` o `GO1`
- Palabras clave (`Keywords`): `tipo=GO2`, `hoja5=si|no`, `anexos=N`

## Para los ingenieros (versión final)
- **Licencia:** en este borrador está desactivada (`docs/licencia-prueba.js`). Para la versión
  final, en `docs/index.html` volver a cargar `licencia-config.js` + `licencia.js` (están
  comentados ahí mismo), borrar `licencia-prueba.js` y ajustar la lista de `docs/sw.js`.
  En `licencia-config.js` quedó `sistema: 'guia_online'`, separado de la licencia `marcas` de la GE2.
- **APK:** `extras/build-apk.yml` es el mismo armado de la app de la GE2; necesita su propio
  `package.json` y `capacitor.config.json` con **otro appId**, para no reemplazar a la app de la GE2.
- Archivos principales: `docs/layout.js` (medidas y armado del documento),
  `docs/pdfexport.js` (PDF), `docs/app.js` (pantallas), `docs/db.js` (datos en el teléfono).
