# Visión del Proyecto — Petal Valley

## Objetivo

Crear una experiencia *cozy* web multiplataforma donde cualquier persona pueda entrar a una florería/invernadero virtual en PC o celular, cuidar y recolectar flores, componer ramos personalizados con libertad artística (posición, rotación, escala y profundidad) y enviarlos como regalos digitales mediante enlaces compartibles.

## Principios fundamentales

1. **100% Frontend**: Sin backend, sin base de datos, sin autenticación y sin servicios externos obligatorios.
2. **Dos modos gráficos equivalentes**: Invernadero 3D en primera persona y Mundo 2D RPG pixel art en Canvas 2D sin WebGL, compartiendo el mismo progreso.
3. **Taller de ramos creativo**: Composición libre en 4 pasos (flores, envoltorio/cinta, dedicatoria, enlace).
4. **Regalos sin servidor**: Formato v2 comprimido con `lz-string` en `#/gift/...`, manteniendo compatibilidad con enlaces v1.


## Evolución a Petal Valley 2.0 (Fase 6)

Petal Valley evoluciona hacia un simulador cozy de gestión floral y narrativa sin perder su esencia original:
- **Modo libre intacto**: cultivar las 8 especies y crear regalos personales mediante enlaces `#/gift/...` sigue siendo 100% libre y sin restricciones de nivel ni monedas.
- **Habitantes y correspondencia**: cinco vecinos originales (Elena, Oliver, Violeta, Arthur y Clara) con 20 capítulos narrativos, cartas de seguimiento, afinidad y **Diario del valle**.
- **Economía preparatoria**: moneda virtual gratuita **Pétalos** y niveles de florista listos para el futuro Mercado Botánico.


## Expansión de Fase 7: Mercado Botánico y personalización
- **Utilidad real para los Pétalos**: Amelia atiende el Mercado Botánico dentro del invernadero ofreciendo desbloqueos permanentes de especies (10 especies totales), regaderas mejoradas con riego múltiple y papelería exclusiva.
- **Recepción universal de regalos**: Cualquier destinatario visualiza todas las flores (incluidas Peonía y Hortensia) y papelería exclusiva en `GiftView` sin necesitar desbloqueos ni haber jugado.
