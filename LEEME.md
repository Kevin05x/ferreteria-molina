# Ferretería Molina: maqueta, versión 4

Abre `index.html` con doble clic. Funciona sin internet (solo WhatsApp y Google Maps lo necesitan).

- `js/productos.js`: catálogo. Borra una línea para quitar un producto.
- `img/productos/`: una imagen por producto. Son renders de Blender, no fotos de lo que vende la tienda. Para cambiar una, reemplaza el archivo con el mismo nombre.
- `js/modelos.js` y `js/texturas.js`: piezas y texturas exportadas de Blender para la web (generado).
- `fuente-3d/`: código de la casa. Para recompilar: `npm install` y `npm run construir`.
- Si el equipo es lento, la página baja sola la nitidez. Con "reducir movimiento" activado no hay animaciones.

Por confirmar con el dueño: productos, marcas, unidades, precios y horario. La fachada es una ilustración, no el local real.
La calculadora usa 39 ladrillos King Kong por m² (dato aproximado de la ficha de Promart).

Licencias: Three.js (MIT). Funnel Display y Funnel Sans: ver `fonts/`.
