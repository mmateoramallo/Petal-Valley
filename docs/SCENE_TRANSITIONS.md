# Transiciones de Escena y Entrega Presencial — Petal Valley 2.0

## 1. Arquitectura multiescena

El estado de la zona activa se centraliza en `useGameStore` (`currentZone`, `currentSpawnKey`, `zoneTransitionId`, `isZoneTransitioning`, `zoneBanner`) y se persiste en `useProgressionStore` / `localStorage` (`petal-valley:progression:v2`).

- **3D**: un único `<Canvas>` WebGL en `src/game/world/GreenhouseCanvas.jsx` monta la escena activa mediante `React.lazy` (`GreenhouseScene`, `VillageGardenScene`, `BotanicalMarketScene`), sin duplicar contextos WebGL ni `AudioContext`.
- **2D**: `src/components/world2d/Greenhouse2DView.jsx` comparte el mismo motor Canvas 2D y delega el renderizado del jardín y del mercado a `src/game2d/zoneRenderers2D.js`.
- **Limpieza al cambiar de zona**: `transitionToZone` reinicia `gameInput`, limpia `hoveredInteractable` e `interactionNotice`, actualiza la ambientación sonora por zona (`audioManager.setZoneAmbience`) sin reiniciar la música de fondo, y muestra brevemente el cartel de nombre de zona.
- **Crecimiento continuo**: las plantas del invernadero continúan avanzando mediante marcas de tiempo en `useGardenStore` sin reiniciarse al salir del invernadero.

## 2. Flujo de reserva, transporte y entrega presencial de ramos

El Taller Botánico conserva intactos el **Regalo personal** (modo libre) y la **Entrega directa** (`💐 Entregar ahora`), e incorpora una tercera opción en contexto de encargo: **«🚶 Llevar en persona»** (`prepareBouquetForPhysicalDelivery`).

1. **Validación y reserva**: valida el ramo con `validateBouquetForOrder` y descuenta las flores exactas del inventario (`useGardenStore.consumeFlowersForBouquet`), guardándolas en `pendingDelivery` (`id`, `orderId`, `characterId`, `items`, `wrapping`, `ribbon`, `reservedFlowers`, `preparedAt`).
2. **Persistencia**: `pendingDelivery` se persiste en `localStorage` junto al encargo activo, sobreviviendo cambios de zona y recargas del navegador.
3. **Representación visual**:
   - **3D**: `src/game/player/HeldBouquet3D.jsx` muestra el ramo envuelto con el papel, cinta y paleta de flores elegidos; se oculta automáticamente al equipar la regadera en el invernadero sin cancelar la entrega.
   - **2D**: `Greenhouse2DView.jsx` dibuja un ramo compacto en manos del florista (cuando no lleva la regadera) y un marcador `💐` sobre el cliente destinatario.
4. **Cancelación y devolución**: el jugador puede cancelar la reserva desde el Taller Botánico o *Cartas del valle* (`cancelPendingPhysicalDelivery`), o devolver el encargo al tablón; en ambos casos `refundFlowersToInventory` devuelve exactamente las flores reservadas.
5. **Confirmación atómica**: al conversar con el cliente destinatario (`NpcDialogueModal.jsx`), **«💐 Entregar ramo preparado»** llama a `deliverPendingBouquetInPerson`, que verifica pedido y destinatario, acredita Pétalos, XP, afinidad y avance narrativo una única vez mediante `commitOrderCompletion` (sin volver a descontar flores ni duplicar recompensas) y abre `OrderCompletionModal.jsx`.
