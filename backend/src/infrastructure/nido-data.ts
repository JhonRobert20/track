/**
 * Datos reales del proyecto Nido (app de diario y rutinas del bebé).
 * Fuente: especificacion_propia/ (01_producto.md, 02_funciones_propias.md, 03_pantallas.md, 04_hitos.md) y diseno/ de la carpeta del proyecto Nido.
 * Reparto: Silvia lleva especificación, diseño, validación, legal y ficha de la tienda; Jhon, el desarrollo.
 */
import { randomUUID } from 'node:crypto';
import type { EpicService } from '../application/epic.service.js';
import type { PageService } from '../application/page.service.js';
import type { TaskService } from '../application/task.service.js';
import type { Block, BlockType } from '../domain/page.js';
import type { TaskPriority, TaskStatus, TaskType } from '../domain/task.js';

export const NIDO_FIGMA_URL = 'https://www.figma.com/design/7AlfEw5nWHIaIKyLBRc4Wm';

const EPICS = {
  V: ['Validación (fase 0)', '#E8C07D'],
  D: ['Diseño y producto', '#C9A6E0'],
  B: ['Base técnica', '#8FB3E8'],
  F: ['Familia e invitaciones', '#9AC7A8'],
  R: ['Rutinas y registros', '#F2A97E'],
  J: ['Diario', '#E89BA7'],
  H: ['Hitos del desarrollo', '#E0B0D0'],
  E: ['Sueño y estados del bebé', '#9FB8D9'],
  M: ['Bienestar de la madre', '#D4A5A5'],
  S: ['Sincronización sin conexión', '#7FC4C0'],
  N: ['Notificaciones', '#B8B3E8'],
  P: ['Nido Plus y pagos', '#F2C879'],
  X: ['Exportar a PDF', '#D9A07A'],
  L: ['Legal y privacidad', '#A8B4C0'],
  G: ['Lanzamiento en Google Play', '#6FB38A'],
  Z: ['Fases 2 y 3', '#C4C2BE'],
} as const;
type EpicKey = keyof typeof EPICS;
type Who = 'silvia' | 'jhon' | null;
type Row = [title: string, epic: EpicKey, who: Who, type: TaskType, priority: TaskPriority, status: TaskStatus, description?: string];

// El orden de la lista es el número de tarea (NIDO-1, NIDO-2…).
const TASKS: Row[] = [
  // --- Fase 0 · hecho ---
  ['Especificación de producto v0.1', 'V', 'silvia', 'task', 'high', 'done',
    'Visión, alcance del MVP, funcionalidades, planes y precios, flujos, modelo de datos, riesgos y hoja de ruta.\nArchivo: especificacion_propia/01_producto.md'],
  ['Guía de identidad visual', 'D', 'silvia', 'task', 'medium', 'done',
    'Paleta tierra (crema, arcilla, salvia, mantequilla), Fraunces + Nunito, radios, sombras, iconos y logo.\nArchivo: diseno/identidad.md'],
  ['Maquetas HTML de las 9 pantallas clave', 'D', 'silvia', 'task', 'medium', 'done',
    'Bienvenida, Hoy, Registrar toma, Diario (Hoy, Calendario, Hitos), Familia, Nido Plus y Su libro.\nArchivo: diseno/maquetas.html'],
  ['Diseño en Figma: variables, componentes y 9 pantallas', 'D', 'silvia', 'task', 'medium', 'done',
    `Archivo "Nido" en Figma (equipo Nido): ${NIDO_FIGMA_URL}\nPáginas Fundamentos, Componentes y Pantallas.`],
  ['Especificación propia: funciones de Silvia', 'V', 'silvia', 'task', 'high', 'done',
    'Hitos por mes con foto, despertar y ventana de vigilia, checklist por defecto sin conexión, registro semanal de estados, lenguaje corporal con consejos, Mi diario y autocuidado.\nArchivos: especificacion_propia/02_funciones_propias.md, 03_pantallas.md y 04_hitos.md'],

  // --- Fase 0 · en curso ---
  ['Diseño en Figma de las funciones propias', 'D', 'silvia', 'task', 'high', 'in_progress',
    `Hecho en HTML: diseno/funciones-propias.html (pantallas 10-17) y componentes nuevos en diseno/fundamentos.html.\nFalta pasarlo a Figma (${NIDO_FIGMA_URL}), página "Funciones propias", cuando el plan Starter vuelva a tener llamadas disponibles. Seguir diseno/sistema/README.md.`],

  // --- Fase 0 · en revisión ---
  ['Guion de entrevistas con familias (The Mom Test)', 'V', 'silvia', 'task', 'medium', 'review',
    'Borrador hecho: investigacion/guion.md, con reglas del método, plantilla de notas y síntesis con 10 hipótesis.\nRevisar, ensayar con una persona de confianza y ajustar.'],

  // --- Fase 0 · por hacer ---
  ['Permiso de las autoras para usar los contenidos de los cursos', 'L', 'silvia', 'task', 'high', 'done',
    'Hitos (In Good Hands) y fichas de lenguaje corporal, registro de estados, preguntas y planner (Marisol Azcona).\nSilvia tiene permiso explícito de las autoras. Transcripciones en especificacion_propia/fuentes/. Guardar allí el permiso por escrito.'],
  ['Validar ventanas de vigilia y textos de consejo con un profesional', 'V', 'silvia', 'task', 'high', 'todo',
    'Tabla por edad, ajuste por estado al despertar y consejos de lenguaje corporal (especificacion_propia/02_funciones_propias.md §2 y §5). Pediatra, enfermera pediátrica o fisioterapeuta infantil.\nLlevar la investigación con fuentes: especificacion_propia/06_ventanas_de_vigilia.md (aplicado: sin predicción antes de los 4 meses; rangos nuevos desde los 4).'],
  ['Comprobar el nombre "Nido" en Google Play, dominio y marca', 'V', 'silvia', 'task', 'high', 'todo',
    'Buscar apps con el mismo nombre en Google Play, dominios disponibles y registro en OEPM / EUIPO (clases 9 y 42).\nHacerlo antes de invertir más en el diseño final.'],
  ['Validar decisiones de producto pendientes', 'V', 'silvia', 'task', 'high', 'todo',
    'Decidir (y anotar en la página "Decisiones abiertas y riesgos"):\n- Plan gratis con 1 foto al día y nunca se borra nada al dejar de pagar.\n- Álbum impreso como compra suelta, fuera de la suscripción.\n- La cuidadora no ve el diario (¿configurable?).\n- Un solo bebé por familia en el MVP.'],
  ['Reclutar 10 familias para entrevistas', 'V', 'silvia', 'task', 'medium', 'todo',
    'Perfiles, canales, mensaje y tabla de seguimiento en investigacion/reclutamiento.md.\nPrimerizos y con más hijos, al menos 2 padres y 2 familias con abuelos o canguro.'],
  ['Hacer las entrevistas Mom Test (5 primeras)', 'V', 'silvia', 'story', 'high', 'todo',
    'Hablar de su día a día, no de Nido. Una nota por entrevista en investigacion/entrevistas/ con la plantilla, en la hora siguiente.'],
  ['Primera síntesis tras 5 entrevistas y ajustar el guion', 'V', 'silvia', 'task', 'medium', 'todo',
    'Rellenar investigacion/sintesis.md: hipótesis H1-H10, patrones y citas.'],
  ['Hacer las entrevistas Mom Test (5 siguientes)', 'V', 'silvia', 'story', 'medium', 'todo'],
  ['Síntesis final y cambios en especificación y Track', 'V', 'silvia', 'story', 'high', 'todo',
    'Decidir qué funciones se quedan, cambian o salen del MVP según la evidencia.'],
  ['Prototipo navegable en Figma: primer uso y registrar toma', 'D', 'silvia', 'task', 'medium', 'todo',
    'Enlazar las pantallas de Figma para probar los dos flujos más importantes en el móvil.'],
  ['Prueba de usabilidad del prototipo con 5 familias', 'V', 'silvia', 'task', 'medium', 'todo',
    'Objetivo: registrar una toma sin ayuda y llegar a Hoy en menos de 90 s en el primer uso.'],
  ['Textos y diseño de la landing de lista de espera', 'V', 'silvia', 'task', 'medium', 'todo',
    'Titular, 3 beneficios, captura de la app y formulario (email + fecha prevista o edad del bebé).'],
  ['Publicar la landing con formulario de lista de espera', 'V', 'jhon', 'task', 'medium', 'todo',
    'Página estática con formulario que guarde emails (consentimiento RGPD explícito). Medir visitas y altas.'],
  ['Prueba técnica: Expo + Supabase + PowerSync', 'B', 'jhon', 'task', 'high', 'todo',
    'Spike de 2-3 días: app mínima que marque una tarea sin conexión y la sincronice con otro móvil en < 5 s.\nResultado: confirmar o cambiar el stack propuesto.'],
  ['Reclutar 12+ testers para la prueba cerrada de Google Play', 'G', 'silvia', 'task', 'high', 'todo',
    'Google Play pide unos 12 testers activos durante 14 días antes de publicar. Empezar ya, a partir de la lista de espera y las entrevistas.'],

  // --- MVP · Diseño y producto ---
  ['Diseñar el flujo completo de primer uso', 'D', 'silvia', 'story', 'high', 'backlog',
    'Bienvenida (máx. 3 pantallas) → crear cuenta → bebé (nombre, fecha, foto) → plantilla de rutinas → invitar → Hoy.'],
  ['Diseñar Familia: perfil del bebé, roles y aceptar invitación', 'D', 'silvia', 'story', 'medium', 'backlog'],
  ['Diseñar Ajustes: notificaciones, plan, exportar y cuenta', 'D', 'silvia', 'story', 'medium', 'backlog'],
  ['Diseñar el modo noche (22:00-7:00)', 'D', 'silvia', 'task', 'medium', 'backlog',
    'Fondo cálido oscuro y brillo bajo para registrar tomas de madrugada. Variables noche/* ya creadas en Figma.'],
  ['Diseñar la maquetación del PDF del diario', 'D', 'silvia', 'story', 'medium', 'backlog',
    'Portada con foto y nombre, página o media página por día, doble página por hito y resumen del mes.'],
  ['Redactar las plantillas de rutinas y la rutina básica por defecto', 'D', 'silvia', 'task', 'medium', 'backlog',
    'Recién nacido, 3-6 meses, Vuelta al trabajo y Casa: tareas, momento del día y recurrencia.\nRutina básica por edad para cuando no hay rutina propia o no hay conexión, con "Un momento para mí".'],
  ['Decidir la navegación: Desarrollo, Mi diario, Para ti y Su libro', 'D', 'silvia', 'task', 'high', 'backlog',
    'Hoy no hay camino dibujado para llegar a Desarrollo, Mi diario ni Su libro, y hay dos "Hitos" con el mismo nombre.\nMapa actual, problemas y 3 opciones: especificacion_propia/05_mapa_de_pantallas.md. Probarlo en el prototipo.'],
  ['Redactar textos de consejo: lenguaje corporal y vigilia', 'D', 'silvia', 'task', 'high', 'backlog',
    'Masaje, baño, piel con piel, posturas de descarga, ambiente tranquilo y rutina previsible. Tono cálido, sin diagnóstico. Pasan revisión profesional.'],
  ['Revisión de accesibilidad del diseño', 'D', 'silvia', 'task', 'low', 'backlog',
    'Contraste AA, texto escalable y botones de al menos 48 dp.'],

  // --- MVP · Base técnica ---
  ['Crear la app Expo con navegación de 4 pestañas', 'B', 'jhon', 'task', 'high', 'backlog',
    'React Native + Expo + TypeScript. Pestañas Hoy, Diario, Familia y Ajustes, y botón flotante "+".'],
  ['Configurar Supabase en la UE con entornos de desarrollo y producción', 'B', 'jhon', 'task', 'high', 'backlog'],
  ['Esquema de base de datos y políticas RLS por familia y rol', 'B', 'jhon', 'story', 'high', 'backlog',
    'Usuario, Familia, Miembro, Bebé, Tarea, Registro de tarea, Entrada de diario, Foto y Exportación.\nTodo dato pertenece a una familia; la cuidadora no accede al diario ni a las fotos.'],
  ['Registro e inicio de sesión con email y Google', 'B', 'jhon', 'story', 'high', 'backlog'],
  ['Tema y componentes base a partir de Figma', 'B', 'jhon', 'task', 'medium', 'backlog',
    'Colores, tipografías (Fraunces, Nunito), botones, chips, avatares y tarjetas.'],
  ['Builds con EAS y CI', 'B', 'jhon', 'task', 'medium', 'backlog',
    'Compilar en cada cambio de la rama principal y publicar en la pista de pruebas internas.'],
  ['Registro de errores en producción', 'B', 'jhon', 'task', 'low', 'backlog'],

  // --- MVP · Familia ---
  ['Crear familia y perfil del bebé', 'F', 'jhon', 'story', 'high', 'backlog', 'Nombre, fecha de nacimiento y foto opcional.'],
  ['Invitar por enlace y código de 6 caracteres', 'F', 'jhon', 'story', 'high', 'backlog',
    'Compartir por WhatsApp. La invitación caduca a los 7 días.'],
  ['Aceptar invitación, también tras instalar desde Google Play', 'F', 'jhon', 'story', 'high', 'backlog',
    'Si no tiene la app, va a Google Play y al abrirla la invitación se recupera.'],
  ['Roles Administrador, Familia y Cuidador', 'F', 'jhon', 'story', 'medium', 'backlog'],
  ['Nombre visible y color por miembro', 'F', 'jhon', 'task', 'low', 'backlog', 'Se usa para firmar tareas y entradas.'],

  // --- MVP · Rutinas ---
  ['Pantalla Hoy: checklist por momento del día', 'R', 'jhon', 'story', 'high', 'backlog', 'Mañana, Tarde, Noche y Cuando toque.'],
  ['Marcar y desmarcar tareas guardando quién y cuándo', 'R', 'jhon', 'story', 'high', 'backlog'],
  ['Recurrencia: diaria, días de la semana y cada X horas', 'R', 'jhon', 'story', 'medium', 'backlog'],
  ['Plantillas de rutinas al crear la familia', 'R', 'jhon', 'story', 'medium', 'backlog'],
  ['Registrar toma con temporizador', 'R', 'jhon', 'story', 'high', 'backlog',
    'Pecho izquierdo, derecho o biberón (+ ml). Recuerda la última opción. Hora manual opcional.'],
  ['Registrar pañal y sueño', 'R', 'jhon', 'story', 'high', 'backlog', 'Pañal: pipí o caca. Sueño: inicio y fin.'],
  ['Medicación con dosis y recordatorio obligatorio', 'R', 'jhon', 'story', 'medium', 'backlog'],
  ['Cabecera "Última toma hace X" en tiempo real', 'R', 'jhon', 'story', 'medium', 'backlog'],
  ['Asignar una tarea a un miembro', 'R', 'jhon', 'task', 'low', 'backlog'],
  ['Edad exacta del bebé y zona horaria', 'R', 'jhon', 'task', 'medium', 'backlog',
    '"4 meses y 12 días". Los registros de madrugada cuentan en el día local, no en UTC.'],
  ['Rutina básica por defecto incluida en la app (sin conexión)', 'R', 'jhon', 'story', 'high', 'backlog',
    'Si no hay rutina propia o no hay internet en el primer uso, cargar la rutina básica por edad que va dentro de la app.'],

  // --- MVP · Hitos del desarrollo ---
  ['Contenido de hitos por tramo de edad dentro de la app', 'H', 'jhon', 'task', 'high', 'backlog',
    '8 tramos (recién nacido a 11-12 meses) desde especificacion_propia/04_hitos.md. Edad corregida para prematuros: semana de nacimiento en el perfil.'],
  ['Pantalla Hitos del mes con progreso', 'H', 'jhon', 'story', 'high', 'backlog',
    'Abre el tramo de la edad actual, permite ver otros. Progreso "8 de 17", sin colores de alarma. Aviso fijo "Cada bebé tiene su ritmo".'],
  ['Al marcar un hito: añadir foto, fecha y nota', 'H', 'jhon', 'story', 'high', 'backlog',
    'Hoja inferior con cámara o galería, fecha (hoy por defecto) y nota opcional. Se puede saltar.'],
  ['El hito marcado crea una entrada de hito en el diario', 'H', 'jhon', 'task', 'medium', 'backlog',
    'Con la edad del bebé ese día. Aparece en Calendario (estrella) y en la línea de Hitos.'],

  // --- MVP · Sueño y estados ---
  ['Pregunta "¿Cómo se ha despertado?" al terminar un sueño', 'E', 'jhon', 'story', 'high', 'backlog',
    'Somnoliento, tranquilo, activo o llorando; se despertó solo o lo despertaron. Duración calculada si hay inicio.'],
  ['Calcular la ventana de vigilia por edad y estado (desde 4 meses)', 'E', 'jhon', 'story', 'high', 'backlog',
    'Solo con 4 meses o más de edad corregida. Base: media del bebé en 7 días (o centro del rango si no hay historial); ±20 min según el estado al despertar; acotado al rango de su edad (4-6 m 1h30-2h30, 6-9 m 2-3 h, 9-12 m 2h30-3h30, 12-18 m 3-4 h). Sueños < 30 min usan el mínimo. Sin conexión.\nEspecificación: especificacion_propia/02_funciones_propias.md §2 y 06_ventanas_de_vigilia.md'],
  ['"Próximo sueño hacia las…" en Hoy y aviso 10 min antes', 'E', 'jhon', 'story', 'medium', 'backlog',
    'Pantalla 13. Solo desde 4 meses de edad corregida. Texto fijo: "Es una referencia: si ves señales de sueño antes, hazle caso a él". Aviso único al cumplir 4 meses.'],
  ['Tarjeta "Fíjate en sus señales" para menores de 4 meses', 'E', 'jhon', 'story', 'high', 'backlog',
    'Pantalla 13b. Sin hora prevista ni notificación: cuánto lleva despierto, señales de cansancio y referencia suave por edad. Se sigue registrando el despertar.\nEspecificación: especificacion_propia/02_funciones_propias.md §2 y 03_pantallas.md (13b)'],
  ['Registro semanal de estados (7 días × 5 estados)', 'E', 'jhon', 'story', 'medium', 'backlog',
    'Somnoliento, sueño, tranquilo, activo y llanto. Se rellena con despertares y sueños; se puede añadir a mano. Intensidad de color por celda.'],
  ['Lenguaje corporal diario: señales de tensión y regulación', 'E', 'jhon', 'story', 'high', 'backlog',
    'Dos listas para marcar una vez al día y resumen "La mayoría / Solo algunas / Ninguna".'],
  ['"Otros aspectos" en el perfil del bebé', 'E', 'jhon', 'task', 'low', 'backlog',
    'Reflujo, cólicos, estreñimiento, parto con fórceps, hipersensibilidad… Se rellena una vez y se puede actualizar.'],
  ['Consejos y aviso "Coméntalo con tu pediatra" según las señales', 'E', 'jhon', 'story', 'high', 'backlog',
    'Consejo de relajación o regulación según el bloque. Aviso si se repiten señales 5 de 7 días o en señales marcadas como sensibles. Nunca diagnóstico ni puntuación.'],
  ['Exportar 2 semanas de registros para la consulta', 'E', 'jhon', 'task', 'medium', 'backlog',
    'PDF sencillo con sueños, estados y lenguaje corporal para enseñar al pediatra.'],

  // --- MVP · Bienestar de la madre ---
  ['Mi diario: 3 preguntas diarias privadas', 'M', 'jhon', 'story', 'high', 'backlog',
    '¿Qué me ha salido bien y cómo repetirlo? ¿Qué puedo aprender para que duerma mejor? ¿Qué necesita para estar más tranquilo? Más "Cómo estoy hoy". Solo lo ve quien lo escribe.'],
  ['Autocuidado: "5 cosas que me encanta hacer" en el primer uso', 'M', 'jhon', 'story', 'medium', 'backlog',
    'Paso opcional tras crear el bebé, editable en Ajustes.'],
  ['Tarea diaria "Un momento para mí" con una de las 5 cosas', 'M', 'jhon', 'task', 'medium', 'backlog', 'Rota entre las 5 cosas cada día.'],
  ['Ánimo al despertar y al dormir, y "¿Qué hice por mí hoy?"', 'M', 'jhon', 'story', 'medium', 'backlog'],
  ['Privacidad por miembro para Mi diario y autocuidado', 'M', 'jhon', 'task', 'high', 'backlog',
    'Políticas RLS por usuario: ni la pareja ni la familia lo ven. No entra en el PDF salvo que se elija.'],

  // --- MVP · Diario ---
  ['Añadir al diario: foto, texto y estado de ánimo', 'J', 'jhon', 'story', 'high', 'backlog', 'Objetivo: en menos de 10 segundos.'],
  ['Subir fotos comprimidas a almacenamiento privado', 'J', 'jhon', 'task', 'high', 'backlog',
    '~1.600 px de lado largo; el original solo en Plus.'],
  ['Marcar una entrada como hito', 'J', 'jhon', 'story', 'medium', 'backlog', 'Etiquetas predefinidas (primera sonrisa, primer diente…) o libres.'],
  ['Resumen automático del día', 'J', 'jhon', 'story', 'medium', 'backlog', 'Número de tomas, horas de sueño y pañales, plegado bajo la entrada.'],
  ['Vista Diario · Hoy', 'J', 'jhon', 'story', 'medium', 'backlog'],
  ['Vista Calendario con miniaturas y estrellas de hito', 'J', 'jhon', 'story', 'medium', 'backlog'],
  ['Vista Hitos: línea del tiempo con la edad', 'J', 'jhon', 'story', 'medium', 'backlog'],
  ['La cuidadora no accede al diario ni a las fotos', 'J', 'jhon', 'task', 'high', 'backlog', 'Con políticas RLS y ocultando la pestaña.'],

  // --- MVP · Sincronización ---
  ['Base de datos local con sincronización', 'S', 'jhon', 'story', 'high', 'backlog',
    'Toda la checklist funciona sin conexión. Un cambio llega a los demás en menos de 5 s.'],
  ['Resolución de conflictos', 'S', 'jhon', 'task', 'medium', 'backlog',
    'Gana el último cambio por registro. Los registros de tareas solo se añaden, nunca se editan.'],
  ['Cola de subida de fotos al recuperar la red', 'S', 'jhon', 'task', 'medium', 'backlog'],

  // --- MVP · Notificaciones ---
  ['Configurar notificaciones locales y push', 'N', 'jhon', 'task', 'medium', 'backlog', 'Expo Notifications y Firebase Cloud Messaging.'],
  ['Recordatorios de tareas y medicación', 'N', 'jhon', 'story', 'medium', 'backlog', 'Solo al asignado; si no hay, a todos.'],
  ['Aviso "Toca toma" cada X horas desde la última', 'N', 'jhon', 'story', 'medium', 'backlog'],
  ['Push "Marta ha añadido una foto al diario"', 'N', 'jhon', 'story', 'medium', 'backlog'],
  ['Push "Hoy cumple N meses" y recordatorio suave de diario', 'N', 'jhon', 'story', 'low', 'backlog',
    'Recordatorio a las 20:30 si el día está vacío; desactivable. Máximo 1 notificación no solicitada al día.'],
  ['Recordatorios suaves de lenguaje corporal y Mi diario', 'N', 'jhon', 'task', 'low', 'backlog',
    'Lenguaje corporal por la tarde y Mi diario por la noche; desactivables y dentro del límite diario.'],

  // --- MVP · Plus ---
  ['Integrar RevenueCat con Google Play Billing', 'P', 'jhon', 'story', 'high', 'backlog',
    '3,99 €/mes o 29,99 €/año, prueba de 7 días. Una suscripción cubre a toda la familia.'],
  ['Límites del plan gratis', 'P', 'jhon', 'story', 'high', 'backlog',
    '2 miembros y 1 foto al día. Si deja de pagar no se borra nada: solo se bloquea añadir más.'],
  ['Pantalla Nido Plus y momentos de oferta', 'P', 'jhon', 'story', 'medium', 'backlog',
    'Al invitar al 3.er miembro, al añadir la 2.ª foto del día y al exportar más de un mes.'],
  ['Textos de la pantalla Plus y de los momentos de oferta', 'P', 'silvia', 'task', 'medium', 'backlog', 'Tono de valor, nunca de bloqueo.'],
  ['Crear los productos de suscripción en Play Console', 'P', 'jhon', 'task', 'medium', 'backlog'],

  // --- MVP · PDF ---
  ['Motor de PDF en servidor con aviso al terminar', 'X', 'jhon', 'story', 'high', 'backlog'],
  ['PDF mensual gratis con marca de agua "Hecho con Nido"', 'X', 'jhon', 'story', 'medium', 'backlog'],
  ['PDF Plus: rangos, solo hitos, 300 ppp y temas', 'X', 'jhon', 'story', 'medium', 'backlog'],

  // --- MVP · Legal ---
  ['Política de privacidad y condiciones de uso', 'L', 'silvia', 'task', 'high', 'backlog',
    'Explicar con claridad que se guardan fotos y datos de un menor. Datos en la UE.'],
  ['Formulario de seguridad de datos de Google Play', 'L', 'silvia', 'task', 'medium', 'backlog'],
  ['Exportar y borrar la cuenta desde la app (RGPD)', 'L', 'jhon', 'story', 'medium', 'backlog'],
  ['Aviso "no sustituye al pediatra" en hitos, vigilia y lenguaje corporal', 'L', 'silvia', 'task', 'high', 'backlog',
    'La app da consejos de cuidado pero nunca diagnostica. Revisar que ningún texto suene a diagnóstico y que los datos de salud del bebé figuren en la política de privacidad.'],

  // --- MVP · Lanzamiento ---
  ['Cuenta de desarrollador de Google Play', 'G', 'silvia', 'task', 'medium', 'backlog'],
  ['Ficha de Google Play: icono, capturas y textos', 'G', 'silvia', 'task', 'medium', 'backlog',
    'Frase: "Toda tu familia al día con el bebé. Rutinas compartidas y un diario que se convierte en recuerdo."'],
  ['Publicar en la pista de prueba cerrada', 'G', 'jhon', 'task', 'high', 'backlog'],
  ['Prueba cerrada de 14 días y recogida de opiniones', 'G', 'silvia', 'story', 'high', 'backlog'],
  ['Medir las métricas de éxito', 'G', 'jhon', 'task', 'medium', 'backlog',
    'Familias activas semanales, % con 2+ miembros, retención a 30 días, días con diario y conversión a Plus.'],
  ['Lanzamiento en España', 'G', 'jhon', 'story', 'high', 'backlog'],

  // --- Fases 2 y 3 ---
  ['Fase 2 · Álbum impreso', 'Z', null, 'story', 'low', 'backlog',
    'Compra suelta con Stripe e impresión bajo demanda (Gelato, Prodigi…). 35-45 € tapa blanda, 49-59 € tapa dura.'],
  ['Fase 2 · "Hace un año hoy" y resumen mensual mejorado', 'Z', null, 'story', 'low', 'backlog'],
  ['Fase 2 · Varios bebés por familia', 'Z', null, 'story', 'low', 'backlog'],
  ['Fase 2 · Planner de autocuidado completo', 'Z', null, 'story', 'low', 'backlog',
    'Sueño propio, comidas, agua, ejercicio, "físicamente me siento" y planner semanal por horas.'],
  ['Fase 3 · App en inglés', 'Z', null, 'story', 'low', 'backlog'],
  ['Fase 3 · Publicar en iOS', 'Z', null, 'story', 'low', 'backlog'],
  ['Fase 3 · Widget de inicio y tareas de casa ampliadas', 'Z', null, 'story', 'low', 'backlog'],
];

const b = (type: BlockType, text: string, checked?: boolean): Block => ({ id: randomUUID(), type, text, checked });

const PAGES: { title: string; blocks: Block[] }[] = [
  {
    title: 'Visión y plan',
    blocks: [
      b('p', 'Nido es el lugar donde toda la familia sabe qué toca hoy con el bebé y guarda lo que ha pasado.'),
      b('h2', 'Tres piezas'),
      b('bullet', 'Rutinas compartidas: tomas, pañales, siestas, medicinas y tareas de casa. Cualquiera marca y todos lo ven al momento.'),
      b('bullet', 'Diario: una foto y una frase al día, hitos y un resumen automático. Con el tiempo, un PDF y un álbum impreso.'),
      b('bullet', 'Conocer al bebé y cuidarte tú: hitos por mes con foto, cómo se despierta y su ventana de vigilia, estados y lenguaje corporal, Mi diario y autocuidado.'),
      b('h2', 'Para quién'),
      b('bullet', 'Madre o padre principal: no cargar con toda la información mental.'),
      b('bullet', 'Pareja: saber qué se ha hecho sin preguntar.'),
      b('bullet', 'Abuelos: ayudar sin equivocarse y ver fotos.'),
      b('bullet', 'Canguro o cuidadora: seguir las instrucciones del día.'),
      b('h2', 'Hoja de ruta'),
      b('bullet', 'Fase 0 · Validación (2-3 semanas): maquetas, entrevistas con 10 familias, lista de espera.'),
      b('bullet', 'Fase 1 · MVP (8-12 semanas): alcance completo, prueba cerrada y lanzamiento en España.'),
      b('bullet', 'Fase 2 · Recuerdos: álbum impreso, "hace un año hoy", resumen mensual mejorado y varios bebés.'),
      b('bullet', 'Fase 3 · Crecimiento: inglés, iOS, widget y tareas de casa ampliadas.'),
      b('h2', 'Planes'),
      b('bullet', 'Gratis: 2 miembros, 1 foto al día, PDF mensual con marca de agua.'),
      b('bullet', 'Nido Plus: 3,99 €/mes o 29,99 €/año. Miembros ilimitados, 10 fotos al día y vídeos, PDF sin marca, estadísticas.'),
      b('h2', 'Métricas a 3 meses del lanzamiento'),
      b('bullet', '500 familias activas semanales.'),
      b('bullet', 'Más del 60 % de familias con 2 o más miembros.'),
      b('bullet', 'Retención a 30 días por encima del 35 %.'),
      b('bullet', 'Conversión a Plus del 4-6 %.'),
    ],
  },
  {
    title: 'Decisiones abiertas y riesgos',
    blocks: [
      b('h2', 'Decisiones por validar'),
      b('todo', 'Plan gratis con 1 foto al día y nunca se borra nada al dejar de pagar', false),
      b('todo', 'Álbum impreso como compra suelta, fuera de la suscripción', false),
      b('todo', 'La cuidadora no ve el diario (¿configurable por familia?)', false),
      b('todo', 'Un solo bebé por familia en el MVP; gemelos y hermanos en fase 2', false),
      b('todo', 'Stack definitivo tras la prueba técnica (Expo + Supabase + PowerSync)', false),
      b('todo', 'Permiso de las autoras para los contenidos de los cursos (concedido)', true),
      b('todo', '¿La foto de un hito cuenta para el límite de 1 foto al día del plan gratis?', false),
      b('todo', '¿Dónde van Desarrollo, Mi diario, Para ti y Su libro? (ver especificacion_propia/05_mapa_de_pantallas.md)', false),
      b('todo', 'Tabla de ventanas de vigilia y consejos revisados por un profesional', false),
      b('h2', 'Riesgos'),
      b('bullet', 'Prueba cerrada de Google Play: hacen falta unos 12 testers durante 14 días. Reclutar desde ya.'),
      b('bullet', 'Coste de almacenamiento de fotos: ~100 MB por familia y año con el límite gratis.'),
      b('bullet', 'Nombre "Nido": comprobar Google Play, dominio y marca antes del diseño final.'),
      b('bullet', 'Datos de un menor: privacidad clara, datos en la UE. Consejos de cuidado sí, diagnósticos nunca.'),
      b('bullet', 'Contenidos de los cursos: hay permiso de las autoras; guardarlo por escrito en especificacion_propia/fuentes/.'),
    ],
  },
  {
    title: 'Enlaces y equipo',
    blocks: [
      b('h2', 'Enlaces'),
      b('bullet', `Diseño en Figma: ${NIDO_FIGMA_URL}`),
      b('bullet', 'Especificación (índice): ~/projects/Nido – Diario y rutinas del bebé/especificacion_propia/README.md'),
      b('bullet', 'Identidad visual: diseno/identidad.md'),
      b('bullet', 'Maquetas HTML: diseno/maquetas.html'),
      b('bullet', 'Producto, funciones propias, pantallas e hitos: especificacion_propia/01 a 05, y transcripciones de los cursos en fuentes/'),
      b('bullet', 'Entrevistas Mom Test: investigacion/ (guion, reclutamiento, plantilla y síntesis)'),
      b('h2', 'Equipo'),
      b('bullet', 'Silvia: especificación, diseño, validación con familias, textos, legal y ficha de Google Play.'),
      b('bullet', 'Jhon: desarrollo de la app, backend, pagos, notificaciones y publicación.'),
      b('h2', 'Cómo usamos este tablero'),
      b('bullet', 'Cada tarea tiene épica (área de la app) y responsable. Filtra por ellas en el tablero y el backlog.'),
      b('bullet', 'Fase 0 está en el tablero; el MVP espera en el backlog. Fases 2 y 3 son tareas grandes sin desglosar.'),
    ],
  },
];

export interface NidoDeps {
  epics: EpicService;
  tasks: TaskService;
  pages: PageService;
}

/** Crea épicas, tareas y páginas de Nido en un proyecto vacío. */
export async function loadNidoData(
  projectId: string,
  { epics, tasks, pages }: NidoDeps,
  userIds: Record<'silvia' | 'jhon', string>,
): Promise<{ epics: number; tasks: number; pages: number }> {
  const epicIds = {} as Record<EpicKey, string>;
  for (const [key, [name, color]] of Object.entries(EPICS) as [EpicKey, readonly [string, string]][]) {
    epicIds[key] = (await epics.create(projectId, { name, color })).id;
  }
  for (const [title, epic, who, type, priority, status, description] of TASKS) {
    await tasks.create(projectId, {
      title,
      type,
      priority,
      status,
      description,
      epicId: epicIds[epic],
      assigneeId: who ? userIds[who] : null,
    });
  }
  for (const page of PAGES) await pages.create({ projectId, ...page });
  return { epics: Object.keys(EPICS).length, tasks: TASKS.length, pages: PAGES.length };
}
