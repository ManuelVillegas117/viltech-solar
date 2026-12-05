# VILTECH Solar Engineering · Doomsday Edition

Plataforma de simulación académica para Photon Labs y TE1020 – Análisis de Circuitos Eléctricos. Manuel Villegas Ávalos, A01742669, grupo 2, Tecnológico de Monterrey, Campus Sinaloa.

## Abrir y publicar

1. Descomprime el paquete, conservando las rutas y el archivo oculto `.nojekyll`.
2. Para probar, arranca `python -m http.server 3000` en la raíz y abre `http://localhost:3000/`. Para validar los cálculos ejecuta `npm test` con Node.js.
3. En el repositorio `ManuelVillegas117/viltech-atlas-electrico`, copia el contenido de la raíz del paquete a la raíz de la rama que publica GitHub Pages. Conserva las carpetas `assets`, `css` y `js`.
4. En **Settings → Pages**, usa **Deploy from a branch**, selecciona la rama de publicación y **/ (root)**. Guarda y espera la ejecución de Pages.
5. Abre [la URL de Pages](https://manuelvillegas117.github.io/viltech-atlas-electrico/) y comprueba que muestre Solar Engineering. El enlace **Atlas eléctrico** abre el documento original bajo `atlas.html`. Genera el PDF con el botón del módulo Reporte y elige **Guardar como PDF**, tamaño A4 y gráficos de fondo en el diálogo del navegador.

El proyecto base correspondía al commit `1de6512c3d09865939e9ee7505281d626c981e97`. El Atlas está en `atlas.html` y usa la identidad visual de VILTECH Solar Engineering. Sus mapas y referencias externas conservan sus dependencias originales. La plataforma solar usa rutas relativas y recursos locales, sin claves, servidor de aplicación ni base de datos. Después de la primera visita se almacena en caché la interfaz solar para recarga sin conexión. Los vídeos y sitios externos se manejan por separado.

## Uso

- **Centro de control, caso e inventario** para escoger el escenario y ajustar las cargas. El caso inicial da 6.11 kW conectados y 49.85 kWh por día.
- **Dimensionamiento y circuitos** para comparar potencia, superficie y configuraciones. El caso inicial da 11.68 kWp y 51.392 kWh diarios con 16 módulos. La vista distingue límites comprobados y verificaciones pendientes.
- **Inversores, respaldo y catálogo** para seleccionar modelos, introducir datos documentados y consultar fuentes comerciales. El banco inicial de tres unidades de 51.2 V y 100 Ah genera 15.36 kWh nominales.
- **Cotización y finanzas** para separar prorrateo, adquisición, IVA, autoconsumo, excedentes y recuperación. El cálculo reproduce la referencia presupuestaria con las partidas originales y señala totales parciales.
- **Reporte y presentación** reflejan el escenario en curso. La presentación tiene 11 pasos y admite teclado. La configuración se puede guardar en el dispositivo o intercambiar como JSON.

## Modelo y procedencia

La energía de cada carga es potencia conectada por tiempo y factor de utilización. La demanda simultánea usa el factor de simultaneidad. El factor de escenario ajusta demanda y consumo. El perfil horario reparte las horas de cada carga desde la hora de inicio y distribuye la producción en una curva solar simplificada. El autoconsumo anual se integra hora a hora en los días coincidentes de operación y generación. El método manual admite un porcentaje acotado por la generación y la demanda coincidentes. Los excedentes generan ingresos solo con compensación activada. La proyección aplica degradación y mantenimiento con tarifa constante.

Se conservan 5.5 HSP como supuesto editable de diseño. La [climatología de NASA POWER](https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=ALLSKY_SFC_SW_DWN&community=RE&longitude=-107.39&latitude=24.81&format=JSON) consultada el 4 de diciembre de 2026 reporta 5.8582 kWh/m²/día en plano horizontal para las coordenadas del caso. No se aplica ganancia bifacial adicional. Los límites usan fichas comerciales y de fabricante enlazadas en el catálogo. Permanecen pendientes el coeficiente de Vmp del panel principal, la potencia por MPPT cuando su ficha no la indica, la acometida y los detalles de BMS. Los precios precargados son las referencias del prompt y requieren confirmación. Los campos manuales son supuestos de trabajo que también figuran en el reporte.

## Medios

- Película de fondo original en MP4 H.264 local de 8 segundos sin pista de audio, compuesta con una imagen original generada para VILTECH, desplazamiento de cámara y partículas renderizadas por fotograma. Póster WebP local.
- Cuatro clips originales MP4 locales activados al elegir la reproducción, con escenas de generación solar al amanecer, ciudad y transmisión, electrónica y almacenamiento. Cada clip usa una imagen generada, movimiento de cámara y efectos renderizados por fotograma.
- Núcleo y secuencia inicial de 6.3 segundos en Canvas 2D con proyección en perspectiva, orden de profundidad, geometría tridimensional proyectada y luz calculada. La secuencia se puede omitir y se muestra una vez por sesión al entrar por la portada. El núcleo representa el resultado del simulador de forma conceptual.
- Sonido original sintetizado mediante Web Audio, desactivado inicialmente. Recursos en pausa fuera de pantalla, reducción de partículas en móvil, estado de movimiento reducido y controles de vídeo y rendimiento.
- Aula y diagramas originales en SVG. La distribución y las representaciones de equipo son ilustrativas. Los diagramas del PDF son estáticos.

Este caso es académico y preliminar. La instalación requiere revisión eléctrica, estructural y en campo, documentación del fabricante y validación por personal competente.

### Repetir la prueba de navegador

Con el servidor estático activo en otra terminal, instala Playwright en una copia de trabajo con `npm install --no-save playwright` y `npx playwright install chromium`. Corre `node tests/browser.cjs`. Puedes seleccionar otra URL con `VILTECH_TEST_URL`, un Chromium existente con `VILTECH_CHROMIUM` y un directorio para capturas o PDF con `VILTECH_TEST_OUTPUT`.
