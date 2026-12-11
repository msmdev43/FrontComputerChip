# Fotos de montaje por producto

El selector muestra la foto comercial del catálogo. La vista del gabinete usa un recorte independiente con el mismo encuadre que su capa de referencia.

1. Conseguí una foto propia o una imagen del proveedor con permiso de publicación. Para el gabinete, sacá el lateral y fotografialo de frente, con trípode, luz difusa y la misma distancia en ambas variantes. Para una pieza interna, fotografiala en su orientación de montaje. Usá una toma de canto para la GPU horizontal.
2. Recortá la pieza sin caja ni fondo. Tomá la capa de su familia en `public/armador` como plantilla. Hacé coincidir los puntos de encastre y conservá sus proporciones al exportar. En un gabinete nuevo, alineá la bandeja de la placa madre y la abertura de la fuente con las bases de referencia.
3. Guardá el WebP transparente en una subcarpeta con la familia y usá el ID real del producto como nombre. Por ejemplo, para el producto 42 de placa de video, la ruta sería `src/assets/armador/modelos/gpu/42.webp`.
4. Volvé a compilar el front. Al seleccionar ese producto, su foto tendrá prioridad sobre el acabado de referencia. Verificá la alineación en la vista ampliada antes de publicarla.

Las familias son `procesador`, `motherboard`, `ram`, `almacenamiento`, `gpu`, `fuente`, `gabinete` y `cooler`. Para una foto de gabinete, usá un lienzo de proporción 496 × 515. La vista es ilustrativa. Las dimensiones y la compatibilidad física corresponden a las especificaciones del producto.
