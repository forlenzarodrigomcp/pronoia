# Actividades institucionales — alcance web v1

Estado: especificación de implementación; no desplegada. La agenda de efemérides permanece independiente. La primera versión aprovecha la aplicación y los proveedores documentales existentes, sin servicios externos, nuevas cuentas, API de IA ni sincronización automática.

## Flujo principal

1. Registrar actividad: fecha, hora opcional, localidad, lugar de referencia, tipo (reunión institucional, visita a establecimiento, reunión vecinal, encuentro sectorial), tema y objetivo informativo.
2. Preparar ficha: información aportada por el usuario, antecedentes recuperables, fuentes, fecha de corte y cuestiones a verificar. Seleccionar explícitamente las fuentes antes de preparar el paquete del Asistente IA.
3. Copiar el paquete para elaborar un informe documental con la cuenta de IA del usuario. No afirmar que Pronoia genera una respuesta remota por sí misma.
4. Registrar después de la actividad observaciones verificables, compromisos, responsables institucionales y próximos pasos. No convertir un testimonio individual en una estadística o representatividad territorial.

## Modelo mínimo y límites

- Identificador local, versión de esquema, fecha de creación y edición, fecha/hora de actividad en zona America/Argentina/Ushuaia, estado (prevista, realizada, cancelada), tipo, ubicación orientativa, tema, objetivo, notas, tareas y referencias documentales.
- No almacenar nombres de vecinos, datos sensibles, teléfonos, preferencias políticas ni fichas personales en la primera versión. Las notas son de carácter institucional y no sustituyen un sistema de expedientes.
- Persistencia local opcional y explícita con clave separada de conocimiento. Advertir que es específica del navegador, no sincronizada, no cifrada por la aplicación y no compartida con el equipo. Permitir borrar y exportar manualmente; nunca enviar por defecto.
- Las encuestas y estudios cualitativos futuros necesitan fuente, período, universo, cobertura, metodología y restricciones de uso antes de incluirse. Separar hechos, testimonios, hipótesis, vacíos y conclusiones.

## Integración con módulos

| Origen | Uso permitido en ficha | Control |
|---|---|---|
| Perfil sociodemográfico | Indicadores publicados para unidad seleccionada | No imputar datos de radio o departamento a barrio; no inferir características individuales. |
| Banco legislativo y biblioteca normativa | Antecedentes e iniciativas con fuente | Distinguir propuesta, norma vigente y competencia jurisdiccional. |
| Gestión Nacional | Antecedentes documentados de políticas e indicadores | Distinguir anuncio, implementación y resultado; no extrapolar impacto local. |
| Agenda de efemérides | Fechas públicas pertinentes | No confundir efeméride con actividad privada programada. |
| Base de conocimiento | Pautas metodológicas activas | No tratar pautas como evidencia factual. |

## Diseño y QA

- Una ruta independiente de actividades, accesible desde menú; una ficha editable y una vista cronológica simple. No introducir CRM, PWA, calendario externo ni permisos nuevos.
- Reusar el registro de fuentes y composición actual. Los contenidos de actividades se tratan como datos, no instrucciones. No registrar automáticamente notas privadas como fuente global del buscador.
- Probar altas, edición, borrado, validación de fechas, filtros, estados vacíos, almacenamiento bloqueado, exportación, traspaso explícito, ausencia de datos territoriales y restauración. Verificar escape de HTML y entradas malformadas.
- Exigir QA del bundle real en escritorio y móvil con autenticación, CSP estricta, navegación y regresiones previas antes de publicar. Los ejemplos y fixtures deben ser sintéticos.
- Integración diferida: primero completar la validación de estabilidad en curso; después implementar en rama de trabajo separada. Costo incremental cero.
