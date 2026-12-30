---
name: astro-client-performance
description: "Aplica una política preventiva de JavaScript mínimo en proyectos Astro. Use al crear, modificar o revisar páginas, layouts, componentes, estilos, animaciones, interacciones, formularios, navegación, dependencias, scripts, integraciones o configuración frontend de Astro, incluso en cambios pequeños. Prioriza HTML/CSS estáticos, TypeScript nativo solo cuando haga falta y Preact exclusivamente para interactividad que justifique su coste. Previene nuevas hidrataciones, dependencias y regresiones de rendimiento."
---

# Astro Client Performance

## 1. Alcance y objetivo

Aplicá estas reglas a cada tarea de desarrollo frontend en un proyecto Astro. Construí y evolucioná el sitio sin enviar JavaScript innecesario al navegador.

Esta skill es preventiva: trabajá únicamente dentro del alcance de la tarea actual. No inicies auditorías generales, migraciones masivas, refactorizaciones de deuda existente ni cambios en otros componentes por el solo hecho de cargar esta skill.

Preservá diseño, funcionalidad, animaciones, responsividad, accesibilidad, SEO y mantenibilidad. No elimines ni simplifiques requisitos para obtener una métrica mejor.

## 2. Stack autorizado: política estricta

En el frontend, empleá exclusivamente:

- Astro (.astro) para páginas, layouts, composición, templating, renderizado y contenido.
- HTML semántico y CSS para presentación, estados y comportamientos que pueda resolver el navegador.
- TypeScript nativo para comportamiento en el navegador que no se pueda resolver correctamente con HTML/CSS. Usá APIs web estándar.
- Preact (.tsx, preact y preact/hooks), únicamente cuando una isla interactiva justifique su coste y sea más apropiada que TypeScript nativo.

Astro y su integración oficial @astrojs/preact son válidos cuando corresponda. TypeScript es el lenguaje fuente autorizado para la lógica cliente; el JavaScript compilado que ejecuta el navegador es un resultado esperado del build.

No introduzcas React, react-dom, preact/compat para consumir bibliotecas React, Vue, Svelte, Solid, Angular, Alpine.js, jQuery, frameworks de animación, carruseles o componentes, gestores de estado externos ni otras bibliotecas de JavaScript de ejecución cliente. No agregues paquetes cliente del ecosistema Preact por el solo hecho de usar Preact. No escribas nuevos scripts de lógica cliente en JavaScript sin tipar.

Los paquetes de compilación, tipos, pruebas y herramientas de desarrollo no constituyen un runtime cliente autorizado. Verificá que no terminen accidentalmente en el bundle del navegador.

No rompas integraciones existentes ni elimines dependencias ajenas a la tarea. Si un nuevo requisito exige introducir una biblioteca o un script de terceros prohibido, explicá la incompatibilidad y solicitá autorización explícita antes de introducirlo. No eludas esta regla mediante CDN, import dinámico, alias, código copiado de una librería, scripts externos o dependencias transitivas.

## 3. Decisión obligatoria antes de implementar

Elegí la primera alternativa que satisfaga completamente el requisito:

1. **Astro estático:** si el contenido puede resolverse en build, frontmatter o servidor, no envíes lógica cliente.
2. **HTML/CSS:** si una capacidad nativa permite el comportamiento, la apariencia y la accesibilidad requeridos, no agregues scripts.
3. **TypeScript nativo:** si existe una interacción genuina, implementá el mínimo comportamiento necesario con APIs web estándar y DOM localizado.
4. **Preact:** únicamente si una interfaz realmente necesita estado reactivo coordinado, numerosos estados relacionados, renderizado interactivo complejo u otra necesidad concreta para la que Preact aporte una ventaja demostrable.

No agregues Preact para un componente solo visual ni por conveniencia, costumbre, reutilización de código React o familiaridad con JSX.

Antes de introducir una isla Preact, evaluá una implementación nativa. Justificá brevemente por qué Preact ofrece mejor mantenibilidad, fiabilidad o coste global en ese caso. Considerá tanto el runtime compartido como el coste incremental de la isla, su lógica e hidratación. No elijas Preact si la alternativa nativa es más sencilla y equivalente.

Ejemplos de selección:

| Requisito | Enfoque inicial |
| --- | --- |
| Hero, tarjetas, navegación por enlaces, textos, footer | Astro + HTML/CSS |
| Hover, transiciones y animaciones puramente visuales | CSS |
| Acordeón simple | details/summary si cumple el diseño y comportamiento |
| Menú móvil, diálogo, selector de tema, control de reproducción | HTML/CSS + TypeScript nativo mínimo si hace falta |
| Formulario sencillo | HTML nativo; TypeScript si precisa lógica cliente adicional |
| Flujo de varios pasos con validaciones y estados interdependientes | Evaluar TypeScript; Preact si su ventaja es concreta |
| Sección con contenido estático y un único control interactivo | Mantener la sección en Astro; limitar el comportamiento al control |

No utilizar un patrón nativo si no reproduce los requisitos, el teclado, el foco, la compatibilidad o la apariencia necesarios.

## 4. Astro first: límites de ejecución e hidratación

- Mantener el contenido estático en .astro y renderizar los datos que no dependan del navegador durante build o servidor, según la configuración real del proyecto.
- No convertir una página, layout o sección completa en una aplicación Preact por una interacción pequeña.
- Renderizar componentes Preact sin directiva client:* si deben ser estáticos; preferir Astro en los componentes puramente presentacionales nuevos.
- No importar módulos exclusivos del servidor desde scripts cliente. No serializar datos sensibles ni objetos completos si basta un identificador o un valor mínimo.
- Mantener el árbol interactivo pequeño. Pasar únicamente las props serializables necesarias; conservar contenido estático fuera de la isla siempre que sea viable.
- No cambiar el modo de renderizado, el adaptador, las rutas ni la configuración global solo para evitar JavaScript.

Justificar cualquier directiva client:* en función de la experiencia real:

| Directiva | Cuándo utilizarla |
| --- | --- |
| Sin client:* | No se necesita interactividad cliente |
| client:load | La interacción debe estar lista inmediatamente |
| client:idle | La interacción es secundaria y la espera no perjudica al usuario |
| client:visible | La interacción no es necesaria hasta que la isla entra en pantalla |
| client:media | Solo resulta necesaria bajo una media query concreta |
| client:only="preact" | Excepción: la isla requiere realmente renderizado exclusivo en navegador y no puede renderizarse en servidor |

No elegir client:load automáticamente. Tampoco diferir hidratación si se pierde el primer clic, cambia el estado inicial, aparece un parpadeo, se desplaza el contenido o una interacción perceptiblemente empeora.

## 5. TypeScript nativo: reglas de implementación

- Preferir scripts procesados de Astro y módulos .ts en src. Aprovechar compilación, bundling, deduplicación y tree shaking.
- Evitar scripts is:inline, scripts de lógica en public y scripts externos añadidos para eludir el pipeline. No introducir código JavaScript sin tipar para ganar una supuesta optimización.
- Para un script crítico anterior al primer pintado (por ejemplo, tema persistente), usar el mecanismo compatible con el pipeline del proyecto que preserve el estado inicial y evite parpadeos. Si no es posible con las restricciones, solicitar una excepción en vez de incumplirlas.
- Localizar los selectores al componente; soportar varias instancias y los estados iniciales correctos. Usar atributos data-* y APIs nativas cuando sean adecuados.
- Evitar listeners globales, timers, observers e inicializaciones innecesarias. Limpiar recursos al desmontar o navegar y evitar registros duplicados.
- Respetar el ciclo de vida real de Astro si el proyecto usa navegación cliente o transiciones. No depender únicamente de DOMContentLoaded en rutas que se actualizan sin recarga completa.
- Utilizar IntersectionObserver, event delegation, requestAnimationFrame, matchMedia u otras APIs solo si el problema lo requiere. Evitar lecturas y escrituras alternadas del layout, tareas largas y trabajo redundante por frame.
- Mantener el código local y simple. No construir frameworks propios ni replicar a mano mecanismos reactivos complejos para evadir Preact.
- Cargar por ruta o interacción lo estrictamente necesario; usar imports dinámicos solo si mantienen la disponibilidad y el rendimiento reales.

## 6. Preact: islas justificadas

- Importar de preact y preact/hooks. No importar React ni su runtime.
- Mantener el renderizado inicial coherente entre servidor y navegador. No acceder a window, document, localStorage ni APIs exclusivas del navegador durante el renderizado servidor.
- Mantener el estado lo más local posible y minimizar efectos, suscripciones, renders y props transferidas.
- Limpiar listeners, suscripciones y observers desde el ciclo de vida pertinente.
- No hidratar elementos independientes por comodidad ni dividir una interacción coherente en islas excesivamente fragmentadas.
- Reutilizar una isla existente solo si representa una frontera lógica apropiada y no amplía innecesariamente el JavaScript inicial.
- No añadir una segunda implementación de una interacción que ya exista correctamente.

## 7. CSS, accesibilidad y experiencia

- Preferir HTML semántico, CSS, pseudo-clases, media/container queries, transiciones, animaciones CSS y APIs web nativas. Usar dialog, popover, details/summary y scroll snap cuando sean compatibles con los navegadores objetivo y el requisito.
- Preservar estados hover, focus-visible, active, teclado, foco, cierre mediante Escape cuando corresponda y semántica accesible.
- Respetar prefers-reduced-motion y la estrategia existente de tema, animaciones y diseño responsive.
- No cambiar el diseño o las transiciones para ahorrar JavaScript. Implementar el comportamiento requerido con la opción autorizada más adecuada.
- Evitar introducir CLS, esperas de hidratación, bloqueo del hilo principal, contenido invisible hasta que se ejecute un script o regresiones en la navegación.
- Mantener contenido y navegación básicos disponibles mediante HTML siempre que sea viable, sin prometer que una función interactiva compleja funciona sin JavaScript.

## 8. Prevención de crecimiento del bundle

En cada cambio que afecte JavaScript cliente:

1. Revisar las versiones y configuración instaladas; consultar documentación oficial de Astro/Preact o Context7 si está disponible cuando exista incertidumbre.
2. Comparar la solución propuesta con alternativas estáticas o nativas antes de escribir una nueva dependencia o isla.
3. Revisar la cadena de imports y el alcance de los scripts para evitar que código de una ruta se cargue innecesariamente en otras.
4. Comprobar el build de producción y los assets de las rutas afectadas. Si el cambio es sustancial o aumenta JavaScript, medir antes y después en condiciones iguales.
5. Considerar JavaScript inicial, diferido, inline, serialización necesaria para hidratación, terceros y trabajo ejecutado. No confundir el total de archivos generados con lo transferido por cada ruta.
6. Evitar aumentar JavaScript de una ruta sin una necesidad funcional concreta y proporcionada. Respetar los presupuestos del proyecto si existen; no inventar objetivos porcentuales ni cifras.
7. No disfrazar una regresión trasladando la lógica a HTML, CDN o múltiples requests; no diferir artificialmente tareas solo para mejorar Lighthouse.

Verificar las dependencias del código nuevo y del diff, sin iniciar una limpieza global de paquetes preexistentes.

## 9. Criterio de finalización para cambios futuros

Antes de dar por finalizada la tarea, comprobar únicamente el alcance afectado:

- ¿Se usó Astro/HTML/CSS donde no hacía falta interactividad?
- ¿Cada script cliente tiene una necesidad real y está escrito en TypeScript?
- ¿Cada isla Preact nueva o modificada está justificada y usa una estrategia adecuada?
- ¿Se evitó introducir frameworks y bibliotecas cliente no autorizados?
- ¿El código se entrega únicamente en las rutas y momentos que lo necesitan?
- ¿Se preservaron funcionalidad, diseño, estados visuales, animaciones, SEO, accesibilidad y comportamiento responsive?
- ¿Se probaron la primera interacción y la navegación relevante en un navegador cuando hubo cambios interactivos?
- ¿Se ejecutaron build, comprobación de tipos y tests/linter disponibles y pertinentes?
- ¿Se verificó el impacto de JavaScript cuando el cambio lo requiere?

Corregir cualquier incumplimiento introducido por la tarea antes de terminar. Si una prueba o medición no pudo ejecutarse, declararlo sin inventar resultados.

Informar brevemente qué enfoque se eligió (Astro estático, TypeScript nativo o Preact), qué JavaScript fue necesario y por qué, junto con las verificaciones realizadas. No generar informes extensos de auditoría salvo solicitud expresa.

**Principio rector:** HTML y CSS por defecto; TypeScript solo cuando sea necesario; Preact solo cuando realmente aporte valor. Ninguna otra tecnología de ejecución cliente sin autorización expresa.
