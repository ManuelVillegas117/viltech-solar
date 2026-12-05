# Validación de entrega · 4 de diciembre de 2026

El alcance se contrastó con los cinco checklists transcritos en el prompt maestro y la extensión Doomsday. La revisión posterior cotejó los dos documentos oficiales adjuntos. Las fotografías del aula y del catálogo siguen pendientes.

| Checklist | Resultado | Evidencia y pendientes |
|---|---|---|
| 01 · Identidad visual | Verificado | Marca original, logotipo vectorial, portada cinematográfica, paleta aplicada a la interfaz y el PDF. Se revisaron capturas de escritorio y móvil. |
| 02 · Publicación y funcionamiento | Verificado localmente | La aplicación se ejecutó sin backend desde la raíz y una ruta de repositorio bajo un subdirectorio. Se comprobó recarga sin conexión del simulador en Chromium tras instalar su caché. La publicación de esta revisión en GitHub Pages está pendiente. |
| 03 · Ingeniería | Verificado con datos pendientes | Inventario, análisis, FV, circuito, banco, catálogo, inversión y economía probados. Se verificaron en gabinete las cotas térmicas del caso inicial, la potencia por MPPT y la compatibilidad documental CAN. Queda verificar el equipo exacto, la acometida y la comunicación BMS en sitio. |
| 04 · Reporte técnico-comercial | Verificado en Chromium | Vista previa y botón de impresión probados. Se exportó un PDF A4 de seis páginas y se revisaron los resultados y el diseño, incluyendo portada, diagramas, anexos, paginación y referencias. |
| 05 · Validación final | Verificado en el entorno | Pruebas de escritorio y móvil, Chromium y WebKit, comprobación de MP4 y fuentes comerciales accesibles. Falta la prueba en Safari de Apple y Edge instalados en sus plataformas de destino, y la prueba sobre Pages tras publicar. |

## Pruebas ejecutadas

- Node.js, cuatro pruebas automatizadas de cálculo. Valores base: 6,110 W, 49.85 kWh/día, 1,096.70 kWh/mes, 13,160.40 kWh/año, 16 paneles, 11.68 kWp, 51.392 kWh/día generados, 15.36 kWh nominales de batería. Casos negativos de entradas, límites térmicos y corriente por MPPT, cero generación, compensación, mantenimiento y presupuesto.
- Chromium mediante Playwright a 1440 × 900 y viewport móvil de 390 × 844. Navegación de los 13 módulos del simulador más el Atlas. Alta, edición y baja de equipos, cambio de panel, inversor y batería, ajuste térmico y detección de incompatibilidades, cambio de tarifa, guardado, exportación e importación JSON, restablecimiento, PDF y presentación con flechas. Sin excepciones JavaScript durante el recorrido.
- Se reprodujeron el fondo H.264 y los cuatro clips locales. Se comprobaron pausa, rendimiento, póster, omisión de la intro, repetición manual, persistencia durante la sesión y movimiento reducido. El fondo y las películas carecen de audio. El sonido opcional se genera con Web Audio.
- WebKit Linux, mediante Playwright. Carga móvil, edición del inventario, reporte con valores actualizados y reproducción H.264 del fondo. El motor WebKit proporciona una prueba de compatibilidad complementaria. Safari de Apple no se ejecutó en el entorno.
- PDF generado con Chromium desde la previsualización. Se verificó correspondencia con el escenario inicial, incluido consumo de 49.85 kWh/día, 11.68 kWp, 15.36 kWh nominales y referencia de inversión de $360,492.40 MXN.
- El Atlas parte del `index.html` original. Tras aplicar la identidad de VILTECH Solar Engineering se verificaron los cinco módulos, la navegación desde y hacia la portada y la vista móvil. Los mapas, servicios y datos externos del Atlas dependen de los proveedores del archivo original.
- Fuentes comerciales: las páginas de SYSCOM, fichas del catálogo, NASA POWER y el portal de documentos de Sol-Ark respondieron HTTP 200. Las fichas consultadas permiten verificar especificaciones seleccionadas. Los precios de referencia continúan sujetos a una cotización vigente, y hay discrepancias comerciales documentadas en los módulos 620 W y 15K2P.

## Información pendiente

- Evidencia fotográfica del aula y confirmación de sus cargas si se desea sustituir los valores estimados.
- Precio individual y precio vigente por pallet, inversores y baterías de SYSCOM. El comparador marca datos pendientes. El panel de 630 W carece de importe de referencia.
- Revisión exacta del inversor suministrado. SYSCOM publica 34 A de Isc por MPPT para el 15K2P listado. Otras revisiones documentan 44 A.
- Validación eléctrica, estructural y comercial en sitio y verificación pública después de desplegar la revisión.

- Actualización comercial: precios públicos por pieza con IVA de TODOSEG, Telemática y Controles y TechStore México. Los enlaces y fechas aparecen en Cotización y en el PDF. Retorno simple del escenario base: 10.79 años. Flete y cotización comercial formal por confirmar.

- Compatibilidad eléctrica del caso base: dos cadenas de ocho módulos, una por MPPT. Cada cadena aporta 5.84 kWp frente a 6.5 kW de referencia. A irradiancia STC, la cota inferior de Vmp a 70 °C es 264.10 V y la cota superior a 0 °C es 419.90 V, dentro de 175–425 V. La ficha del panel no publica el coeficiente de Vmp. El manual de integración de Sol-Ark documenta el perfil CAN para Pytes V5. El reporte mantiene pendiente la puesta en marcha.
