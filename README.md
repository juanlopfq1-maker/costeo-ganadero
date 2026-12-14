# Costeo ganadero

Aplicación web para la gestión de una finca ganadera. Funciona en el navegador, sin servidor ni instalación.

## Secciones

- **Lechería**: costo por litro de leche, flujo de caja, ventas y depreciación de animales.
- **Terneros de carne**: costo por kg de carne en pie y registro de pesajes.
- **Potreros** (`potreros.html`): mapa satelital de la finca con:
  - división en potreros (dibujados en el mapa o importados de Google Earth en KML/KMZ)
  - lotes de ganado y rotación (mover lote, días de ocupación y de descanso, carga en UGG/ha)
  - registro de labores por potrero (abonos, encalado, siembra, fumigación, aforo) con costos
  - sanidad por lote (vacunas de aftosa y brucelosis, desparasitación, pesajes)
  - exportación a Google Earth, reporte imprimible y copia de seguridad en JSON

## Uso

Abre `index.html` en el navegador, o publícalo con GitHub Pages (Settings → Pages → rama `main`, carpeta raíz).
Para abrir directamente la sección de potreros, usa `index.html#potreros` o `potreros.html`.

Los datos se guardan en el navegador del equipo (localStorage). Usa los botones de copia de seguridad para no perderlos.

`potreros.html` incluye Leaflet, Leaflet.draw y JSZip dentro del archivo, así que funciona sin conexión. Lo único que no carga sin internet es la imagen satelital.
