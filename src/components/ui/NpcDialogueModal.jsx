import { useEffect, useState } from 'react';
import { FLOWER_SPECIES } from '../../constants/gameConfig.js';
import { getAffinityProgress } from '../../features/characters/characterAffinity.js';
import {
  AMELIA_CHARACTER,
  CHARACTER_CATALOG,
  getCharacterById,
} from '../../features/characters/characterCatalog.js';
import {
  getCharacterTip,
  getRecurringGreeting,
} from '../../features/characters/dialogueEngine.js';
import { MARKET_CATALOG } from '../../features/market/marketCatalog.js';
import { isMarketProductOwned } from '../../features/market/unlockLogic.js';
import { getCharacterStoryProgress } from '../../features/narrative/narrativeEngine.js';
import { deliverPendingBouquetInPerson } from '../../features/orders/orderService.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { audioManager } from '../../utils/audioManager.js';
import { CharacterPortrait } from './CharacterPortrait.jsx';
import { OrderRequirements } from './OrderRequirements.jsx';

const AMELIA_CHAT_STORIES = [
  'Cuando era chica ayudaba a Arthur a clasificar semillas en sobres de papel madera. Volver a abrir este puesto en Petal Valley se siente como cerrar un círculo muy feliz.',
  'En un pueblo costero aprendí a prensar pétalos para fabricar papel floral vintage. Cada vez que alguien envuelve un ramo con cariño, el papel parece cobrar vida.',
  'Si te fijas en las macetas junto a la entrada de tu invernadero, les da el sol justo de la mañana: es el rincón ideal para las peonías y las hortensias.',
  'Me encanta ver cómo los vecinos vuelven a escribirse cartas y a encargar flores. Tu invernadero le devolvió el alma a toda la plaza.',
];

const RESIDENT_GARDEN_CHATS = {
  elena: [
    'Me gusta sentarme cerca de la fuente y escuchar cómo corre el agua. A veces el viento trae el aroma de tus rosas hasta aquí.',
    'Esta mañana volví a ordenar mi caja de fotografías. Cada ramo que preparas encuentra enseguida un lugar junto a la ventana.',
    'El jardín se siente tan sereno desde que el invernadero volvió a abrir sus puertas. Gracias por cuidar este rincón del valle.',
  ],
  oliver: [
    'Estaba dando un paseo para despejar la cabeza y pensar en qué escribir en mi próxima carta… aunque a veces las flores hablan mejor que yo.',
    'Siempre paso frente al tablón del invernadero a ver si hay alguna novedad. Me da un poco de vergüenza dejar mis notas, pero siempre me escuchas.',
    'Me encanta el murmullo de los árboles de la plaza. Aquí afuera es mucho más fácil ordenar las ideas.',
  ],
  violeta: [
    'Estaba observando el ángulo de la luz sobre los arbustos del jardín. Incluso las especies silvestres tienen detalles fascinantes.',
    'Mi herbario ya tiene varias páginas dedicadas a los ejemplares de tu invernadero. La calidad de los tallos se nota a simple vista.',
    'El lenguaje de las flores nunca pasa de moda: cada combinación cuenta una historia distinta si uno aprende a mirar con calma.',
  ],
  arthur: [
    '¡Qué buena brisa corre hoy por la plaza! A esta hora las hojas agradecen el sol suave de la mañana.',
    'Estuve mirando los canteros exteriores y los setos. Ver que el valle vuelve a llenarse de flores me alegra el corazón.',
    'Amelia trajo unas herramientas estupendas para su tienda. ¡En mis tiempos hubiera dado cualquier cosa por una regadera de cobre así!',
  ],
  clara: [
    '¡Mira cómo rebota la luz en el agua de la fuente! Estoy haciendo bocetos mentales para mi próxima serie de pinturas.',
    'Cada vez que paso por tu invernadero me llevo al menos tres ideas nuevas de combinaciones de colores.',
    'El jardín tiene una paleta increíble hoy: verde salvia, piedra cálida y todos esos pequeños destellos de flores silvestres.',
  ],
};

/**
 * Interfaz de conversación física compartida entre 2D y 3D para Amelia y los cinco
 * habitantes narrativos del valle (Elena, Oliver, Violeta, Arthur y Clara).
 */
export function NpcDialogueModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const activeNpcId = useGameStore((s) => s.activeNpcId);
  const openModal = useGameStore((s) => s.openModal);
  const openBouquetModal = useGameStore((s) => s.openBouquetModal);
  const closeModal = useGameStore((s) => s.closeModal);
  const showNotice = useGameStore((s) => s.showNotice);

  const level = useProgressionStore((s) => s.level);
  const petals = useProgressionStore((s) => s.petals);
  const hasVisitedMarket = useProgressionStore((s) => s.hasVisitedMarket);
  const markMarketVisited = useProgressionStore((s) => s.markMarketVisited);
  const unlockedSpecies = useProgressionStore((s) => s.unlockedSpecies);
  const unlockedTools = useProgressionStore((s) => s.unlockedTools);
  const unlockedWrappings = useProgressionStore((s) => s.unlockedWrappings);
  const unlockedRibbons = useProgressionStore((s) => s.unlockedRibbons);

  const availableOrders = useProgressionStore((s) => s.availableOrders);
  const activeOrder = useProgressionStore((s) => s.activeOrder);
  const pendingDelivery = useProgressionStore((s) => s.pendingDelivery);
  const completedChapterIds = useProgressionStore((s) => s.completedChapterIds);
  const completedOrders = useProgressionStore((s) => s.completedOrders);
  const affinityByCharacter = useProgressionStore((s) => s.affinityByCharacter);
  const acceptOrder = useProgressionStore((s) => s.acceptOrder);

  const [chatIndex, setChatIndex] = useState(0);
  const [showOrderPreview, setShowOrderPreview] = useState(false);
  const [speech, setSpeech] = useState({
    text: '',
    expression: 'neutral',
  });

  const isAmelia = activeNpcId === 'amelia';
  const resident = activeNpcId && CHARACTER_CATALOG[activeNpcId] ? CHARACTER_CATALOG[activeNpcId] : null;
  const character = activeNpcId ? getCharacterById(activeNpcId) : null;

  const hasPendingForThisNpc = Boolean(
    resident &&
      pendingDelivery &&
      activeOrder &&
      pendingDelivery.orderId === activeOrder.id &&
      pendingDelivery.characterId === resident.id
  );
  const hasActiveOrderForThisNpc = Boolean(
    resident && activeOrder && activeOrder.characterId === resident.id
  );
  const availableOrderForThisNpc =
    resident && !activeOrder
      ? availableOrders.find((o) => o.characterId === resident.id) || null
      : null;

  useEffect(() => {
    if (activeModal !== 'npc-dialogue' || !activeNpcId) return;
    setShowOrderPreview(false);

    if (activeNpcId === 'amelia') {
      audioManager.playSfx('npcGreet');
      if (!hasVisitedMarket) {
        setSpeech({
          text: AMELIA_CHARACTER.dialogues.firstVisit,
          expression: 'happy',
        });
        markMarketVisited();
      } else {
        const pool = AMELIA_CHARACTER.dialogues.returning;
        setSpeech({
          text: pool[Math.floor(Date.now() / 1000) % pool.length],
          expression: 'neutral',
        });
      }
      return;
    }

    const npc = CHARACTER_CATALOG[activeNpcId];
    if (!npc) return;

    audioManager.playSfx('npcGreet');
    const prog = useProgressionStore.getState();
    const pending = prog.pendingDelivery;
    const currentOrder = prog.activeOrder;
    const availForNpc = !currentOrder
      ? prog.availableOrders.find((o) => o.characterId === activeNpcId)
      : null;

    if (pending && currentOrder && pending.orderId === currentOrder.id && pending.characterId === activeNpcId) {
      setSpeech({
        text: `¡Oh, qué hermoso aroma! ¿Traes el ramo para «${currentOrder.title}» contigo? Me encantaría recibirlo.`,
        expression: 'happy',
      });
    } else if (currentOrder && currentOrder.characterId === activeNpcId) {
      setSpeech({
        text: `¡Hola! Sigo esperando con mucha ilusión el ramo para «${currentOrder.title}». Tómate todo el tiempo que necesites en el invernadero.`,
        expression: 'neutral',
      });
    } else if (availForNpc) {
      setSpeech({
        text: `¡Qué alegría encontrarte por aquí! Justo te dejé una nota en el tablón sobre «${availForNpc.title}». Si gustas, podemos acordarlo ahora mismo.`,
        expression: 'happy',
      });
    } else {
      const seed = Math.floor(Date.now() / 1000) + (prog.completedOrders?.length || 0);
      const greeting =
        getRecurringGreeting(activeNpcId, seed) ||
        RESIDENT_GARDEN_CHATS[activeNpcId]?.[0] ||
        '¡Qué lindo día hace hoy en Petal Valley!';
      setSpeech({
        text: greeting,
        expression: 'neutral',
      });
    }
  }, [activeModal, activeNpcId, hasVisitedMarket, markMarketVisited]);

  if (activeModal !== 'npc-dialogue' || !character) return null;

  // --- Amelia (Botanical Market merchant) ---
  if (isAmelia) {
    const progSnap = {
      unlockedSpecies,
      unlockedTools,
      unlockedWrappings,
      unlockedRibbons,
    };

    const handleChat = () => {
      audioManager.playSfx('menu');
      const text = AMELIA_CHAT_STORIES[chatIndex % AMELIA_CHAT_STORIES.length];
      setChatIndex((i) => i + 1);
      setSpeech({ text, expression: 'happy' });
    };

    const handleNews = () => {
      audioManager.playSfx('paper');
      const unowned = MARKET_CATALOG.filter((p) => !isMarketProductOwned(p, progSnap));
      if (unowned.length === 0) {
        setSpeech({
          text: '¡Ya adquiriste todos los tesoros actuales de mi puesto! Gracias por confiar en mi pequeño mercado.',
          expression: 'happy',
        });
        return;
      }

      const availableNow = unowned.filter((p) => p.requiredLevel <= level);
      const nextLocked = unowned
        .filter((p) => p.requiredLevel > level)
        .sort((a, b) => a.requiredLevel - b.requiredLevel)[0];

      if (availableNow.length > 0) {
        const sample = availableNow[0];
        setSpeech({
          text: `Con tu Nivel ${level} ya puedes conseguir ${availableNow.length} artículo(s) nuevo(s), como «${sample.name}» (${sample.price} Pétalos). ¡Echa un vistazo cuando gustes!`,
          expression: 'happy',
        });
      } else if (nextLocked) {
        setSpeech({
          text: `Cuando alcances el Nivel ${nextLocked.requiredLevel} de florista desbloquearás «${nextLocked.name}». ¡Sigue atendiendo las cartas del valle!`,
          expression: 'emotional',
        });
      }
    };

    const handleOpenProducts = () => {
      audioManager.playSfx('menu');
      openModal('market');
    };

    return (
      <div
        className="pv-modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label="Conversación con Amelia"
      >
        <div className="pv-modal-card pv-npc-talk-modal pv-envelope-open-anim">
          <div className="pv-npc-talk-head">
            <CharacterPortrait
              characterId="amelia"
              expression={speech.expression}
              size={80}
            />
            <div className="pv-npc-talk-meta">
              <span className="pv-letter-badge is-story">Mercado Botánico</span>
              <h2>{AMELIA_CHARACTER.name}</h2>
              <div className="pv-neighbor-epithet">
                {AMELIA_CHARACTER.epithet} · 🌸 {petals.toLocaleString('es-AR')} Pétalos · Nv. {level}
              </div>
            </div>
            <button type="button" className="pv-close-btn" onClick={closeModal} aria-label="Cerrar">
              ✕
            </button>
          </div>

          <div className="pv-npc-talk-bubble">«{speech.text}»</div>

          <div className="pv-npc-talk-options">
            <button type="button" className="pv-btn pv-btn-primary" onClick={handleOpenProducts}>
              🏪 Ver productos
            </button>
            <button type="button" className="pv-btn pv-btn-secondary" onClick={handleChat}>
              💬 Conversar
            </button>
            <button type="button" className="pv-btn pv-btn-secondary" onClick={handleNews}>
              ✨ Consultar novedades
            </button>
            <button type="button" className="pv-btn pv-btn-secondary" onClick={closeModal}>
              👋 Despedirse
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Valley Residents (Elena, Oliver, Violeta, Arthur, Clara) ---
  const aff = getAffinityProgress(affinityByCharacter[resident.id] || 0);
  const story = getCharacterStoryProgress(resident.id, completedChapterIds);
  const deliveredCount = completedOrders.filter((o) => o.characterId === resident.id).length;

  const handleResidentChat = () => {
    audioManager.playSfx('menu');
    setShowOrderPreview(false);
    const pool = [...(RESIDENT_GARDEN_CHATS[resident.id] || [])];
    const tip = getCharacterTip(resident.id, chatIndex);
    if (tip) pool.push(tip);
    if (aff.tier.id === 'trusted_friend' || aff.tier.id === 'close_friend') {
      pool.push(
        `Qué gusto charlar contigo como siempre. Me alegra muchísimo la amistad que construimos entre flores y cartas.`
      );
    }
    const text = pool[chatIndex % Math.max(1, pool.length)] || '¡Qué hermoso día hace hoy!';
    setChatIndex((i) => i + 1);
    setSpeech({ text, expression: chatIndex % 3 === 2 ? 'emotional' : 'happy' });
  };

  const handleResidentProgress = () => {
    audioManager.playSfx('paper');
    setShowOrderPreview(false);
    const favNames = resident.favoriteFlowers
      .map((sp) => FLOWER_SPECIES[sp]?.shortName || sp)
      .join(', ');
    setSpeech({
      text: `Nuestra relación está en «${aff.tier.label}» (${aff.points} pts). Compartimos ${story.completedCount} de ${story.totalCount} capítulos y ${deliveredCount} encargo(s) entregado(s). Mis flores favoritas son: ${favNames}.`,
      expression: story.completedCount > 0 ? 'happy' : 'neutral',
    });
  };

  const handleAcceptInPerson = () => {
    if (!availableOrderForThisNpc) return;
    const res = acceptOrder(availableOrderForThisNpc.id);
    if (!res.ok) {
      showNotice('Encargo en curso', res.reason);
      return;
    }
    audioManager.playSfx('orderAccept');
    setShowOrderPreview(false);
    setSpeech({
      text:
        availableOrderForThisNpc.acceptDialogue?.text ||
        `¡Gracias por aceptar «${availableOrderForThisNpc.title}»! Te esperaré por aquí cuando el ramo esté listo.`,
      expression: availableOrderForThisNpc.acceptDialogue?.expression || 'happy',
    });
    showNotice(
      'Encargo aceptado en persona',
      `${resident.name} te encargó «${availableOrderForThisNpc.title}». También figura en Cartas del valle.`
    );
  };

  const handleDeliverInPerson = () => {
    const res = deliverPendingBouquetInPerson(resident.id);
    if (!res.ok) {
      showNotice('No se pudo entregar', res.reason);
      return;
    }
    audioManager.playSfx('orderDeliver');
    if (res.completion?.leveledUp) {
      setTimeout(() => audioManager.playSfx('levelUp'), 380);
    }
    openModal('order-complete');
  };

  const handleOpenWorkshopForOrder = () => {
    audioManager.playSfx('menu');
    openBouquetModal('order');
  };

  return (
    <div
      className="pv-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Conversación con ${resident.name}`}
    >
      <div className="pv-modal-card pv-npc-talk-modal pv-envelope-open-anim">
        <div className="pv-npc-talk-head">
          <CharacterPortrait
            characterId={resident.id}
            expression={speech.expression}
            size={80}
          />
          <div className="pv-npc-talk-meta">
            <span className="pv-letter-badge is-story">
              {'🌿'.repeat(aff.tier.leaves)} {aff.tier.label}
            </span>
            <h2>{resident.name}</h2>
            <div className="pv-neighbor-epithet">
              {resident.epithet} · Capítulos {story.completedCount}/{story.totalCount}
            </div>
          </div>
          <button type="button" className="pv-close-btn" onClick={closeModal} aria-label="Cerrar">
            ✕
          </button>
        </div>

        <div className="pv-npc-talk-bubble">«{speech.text}»</div>

        {/* Inline preview of available or active order when requested */}
        {showOrderPreview && (availableOrderForThisNpc || (hasActiveOrderForThisNpc && activeOrder)) && (
          <div className="pv-letter-req-box" style={{ marginTop: 10 }}>
            <h4>
              {(availableOrderForThisNpc || activeOrder).title}
            </h4>
            <OrderRequirements requirements={(availableOrderForThisNpc || activeOrder).requirements} compact />
            <div className="pv-letter-rewards" style={{ marginTop: 8 }}>
              <span>🌸 {(availableOrderForThisNpc || activeOrder).rewards.petals} Pétalos</span>
              <span>✨ +{(availableOrderForThisNpc || activeOrder).rewards.xp} XP</span>
              <span>🌿 +{(availableOrderForThisNpc || activeOrder).rewards.affinity} afinidad</span>
            </div>
          </div>
        )}

        <div className="pv-npc-talk-options">
          {hasPendingForThisNpc && (
            <button type="button" className="pv-btn pv-btn-primary" onClick={handleDeliverInPerson}>
              💐 Entregar ramo preparado
            </button>
          )}

          {availableOrderForThisNpc && !showOrderPreview && (
            <button
              type="button"
              className="pv-btn pv-btn-primary"
              onClick={() => {
                audioManager.playSfx('letterOpen');
                setShowOrderPreview(true);
                setSpeech({
                  text: availableOrderForThisNpc.letterText,
                  expression: 'neutral',
                });
              }}
            >
              ✉️ Consultar encargo: {availableOrderForThisNpc.title}
            </button>
          )}

          {availableOrderForThisNpc && showOrderPreview && (
            <button type="button" className="pv-btn pv-btn-primary" onClick={handleAcceptInPerson}>
              ✅ Aceptar encargo ahora
            </button>
          )}

          {hasActiveOrderForThisNpc && !hasPendingForThisNpc && (
            <button
              type="button"
              className="pv-btn pv-btn-primary"
              onClick={handleOpenWorkshopForOrder}
            >
              💐 Preparar encargo en Taller
            </button>
          )}

          <button type="button" className="pv-btn pv-btn-secondary" onClick={handleResidentChat}>
            💬 Conversar
          </button>

          <button type="button" className="pv-btn pv-btn-secondary" onClick={handleResidentProgress}>
            🌿 Ver progreso
          </button>

          <button type="button" className="pv-btn pv-btn-secondary" onClick={closeModal}>
            👋 Despedirse
          </button>
        </div>
      </div>
    </div>
  );
}
