/**
 * Petal Valley 2.0 — Catálogo de personajes recurrentes del valle.
 * Separado de la lógica de UI y de pedidos para facilitar la incorporación
 * de nuevos habitantes y la sustitución de retratos externos.
 */

export const CHARACTER_EXPRESSIONS = ['neutral', 'happy', 'emotional'];

export const PORTRAIT_ASSET_CONFIG = {
  basePath: './assets/characters/npcs',
  resolution: { width: 64, height: 64 },
  format: 'svg',
  defaultExpression: 'neutral',
};

function buildPortraitMap(characterId) {
  const { basePath, format } = PORTRAIT_ASSET_CONFIG;
  return {
    neutral: `${basePath}/${characterId}_neutral.${format}`,
    happy: `${basePath}/${characterId}_happy.${format}`,
    emotional: `${basePath}/${characterId}_emotional.${format}`,
  };
}

export const CHARACTER_CATALOG = {
  elena: {
    id: 'elena',
    name: 'Elena',
    epithet: 'La guardiana de los recuerdos',
    personality: ['Amable', 'Paciente', 'Afectuosa', 'Nostálgica'],
    bio: 'Elena vive desde hace décadas en una casa de piedra al borde del valle. Guarda cartas atadas con hilo, fotografías en sepia y flores prensadas entre libros. Cree con serenidad que un ramo puede despertar memorias que las palabras ya no alcanzan a nombrar.',
    writingStyle: 'Cálido, pausado y evocador, con saludos cercanos y pequeños detalles del pasado.',
    favoriteFlowers: ['rose', 'daisy', 'white_lily'],
    accentColor: '#c96f7b',
    sealColor: '#b55665',
    paperTint: '#fdf6ec',
    portraits: buildPortraitMap('elena'),
    recurringGreetings: [
      'Querido florista, esta mañana abrí las ventanas y pensé que a la mesa del comedor le faltaba un poco de vida.',
      'El aire del valle huele distinto hoy y me trajo ganas de tener flores frescas junto a la ventana.',
      'Pasaba a dejarte una nota breve: la casa siempre se siente más acompañada cuando llega un ramo de tu invernadero.',
    ],
    recurringThanks: [
      'Qué delicadeza tienes con cada tallo. Voy a poner estas flores en el jarrón azul, donde les da el sol de la tarde.',
      'Muchas gracias, querido florista. Apenas las vi sentí que toda la habitación se llenaba de calma.',
      'Cada vez que abro uno de tus ramos vuelvo a sonreír como si recibiera una visita esperada.',
    ],
  },
  oliver: {
    id: 'oliver',
    name: 'Oliver',
    epithet: 'El romántico del valle',
    personality: ['Tímido', 'Soñador', 'Atento', 'Sincero'],
    bio: 'Oliver trabaja restaurando libros antiguos y llena cuadernos enteros con cartas que tacha y vuelve a escribir. Cuando le tiembla la voz para decir lo que siente, confía en el lenguaje silencioso de las flores para acompañarlo.',
    writingStyle: 'Dudoso al principio, tierno y detallista, con pequeñas posdatas y disculpas encantadoras.',
    favoriteFlowers: ['tulip', 'white_lily', 'rose'],
    accentColor: '#5d7fa3',
    sealColor: '#4c6d91',
    paperTint: '#f7f8fc',
    portraits: buildPortraitMap('oliver'),
    recurringGreetings: [
      'Hola… sé que seguramente tienes mucho trabajo, pero quería pedirte ayuda con un pequeño detalle floral.',
      'Escribí tres borradores de esta nota antes de animarme a dejarla en tu tablón. ¿Podrías preparar un ramo sencillo?',
      'Pensé en pasar a saludar y aprovechar para encargar unas flores; siempre aciertas mejor que mis palabras.',
    ],
    recurringThanks: [
      '¡Quedó mucho más bonito de lo que me atrevía a imaginar! Ahora sí siento que puedo entregarlo sin tropezarme con las palabras.',
      'Gracias de verdad. No sé cómo logras que cada ramo parezca decir exactamente lo que uno lleva adentro.',
      'Lo voy a llevar con muchísimo cuidado. Ojalá te dé tanto orgullo verlo como a mí recibirlo.',
    ],
  },
  violeta: {
    id: 'violeta',
    name: 'Violeta',
    epithet: 'La coleccionista botánica',
    personality: ['Reservada', 'Elegante', 'Observadora', 'Curiosa'],
    bio: 'Violeta recorre los senderos del valle con un herbario de cuero y una lupa de latón. Estudia la morfología de las especies locales y recopila las historias que los vecinos atribuyen a cada pétalo.',
    writingStyle: 'Preciso, sobrio y poético, con observaciones botánicas y respeto por el oficio.',
    favoriteFlowers: ['red_spider_lily', 'lavender', 'chrysanthemum'],
    accentColor: '#7b5b9e',
    sealColor: '#69478c',
    paperTint: '#f8f4fb',
    portraits: buildPortraitMap('violeta'),
    recurringGreetings: [
      'Saludos desde mi estudio. Necesito ejemplares frescos para contrastar pigmentos y estructura en mis láminas.',
      'He notado que la luz de esta semana favorece especialmente a tus cultivos. Quisiera encargarte una selección cuidada.',
      'Dejo esta solicitud en tu tablón con la esperanza de observar de cerca algunas especies de tu invernadero.',
    ],
    recurringThanks: [
      'Ejemplares impecables. Se nota la paciencia en el corte de los tallos y la firmeza de los pétalos.',
      'Excelente composición. Tomaré varias notas antes de que el aroma de la lavanda se disperse por el estudio.',
      'Tu invernadero merece figurar en mi cuaderno de campo. Gracias por el esmero.',
    ],
    botanicalNotes: [
      'El lirio araña rojo suele asociarse a los recuerdos que no se apagan, quizá por el contraste de sus estambres largos contra la penumbra.',
      'La lavanda conserva su perfume incluso seca, como una carta guardada durante años entre páginas de lino.',
    ],
  },
  arthur: {
    id: 'arthur',
    name: 'Arthur',
    epithet: 'El viejo jardinero',
    personality: ['Tranquilo', 'Sabio', 'Humilde', 'Bromista'],
    bio: 'Arthur cuidó durante cuarenta años los setos, huertos y plazas de Petal Valley. Hoy disfruta de sus mañanas tomando té en el porche, compartiendo consejos de tierra y observando con orgullo cómo el invernadero vuelve a florecer.',
    writingStyle: 'Cercano, pausado y con humor bonachón, lleno de dichos de jardinería.',
    favoriteFlowers: ['sunflower', 'daisy', 'chrysanthemum'],
    accentColor: '#6d8f58',
    sealColor: '#567843',
    paperTint: '#f9f6ed',
    portraits: buildPortraitMap('arthur'),
    recurringGreetings: [
      '¡Buen día, colega de la regadera! Si las manos todavía te huelen a tierra húmeda, es señal de que vas por buen camino.',
      'Mis rodillas ya protestan cuando me agacho a cortar flores, así que vengo a confiar en el mejor invernadero del valle.',
      'Te dejo un encargo sencillo antes de que se enfríe mi té. Sin apuro, que las flores buenas nunca se apuran.',
    ],
    recurringThanks: [
      '¡Así da gusto! Tallo firme, color vivo y ni una hoja machucada. El valle está en muy buenas manos.',
      'Mira qué preciosura… casi me dan ganas de desempolvar mi vieja pala. Gracias, muchacho.',
      'Un ramo con alma, sí señor. La paciencia en el riego siempre se nota al final.',
    ],
    gardeningTips: [
      'Un riego a tiempo vale más que diez promesas al cielo: si ves la tierra seca, dale agua y deja que el sol haga el resto.',
      'Las margaritas y los girasoles levantan el ánimo de cualquier rincón; nunca subestimes una flor sencilla.',
      'En los canteros hay espacio para todos: mezcla especies y el invernadero siempre tendrá algo listo para cortar.',
    ],
  },
  clara: {
    id: 'clara',
    name: 'Clara',
    epithet: 'La artista del pueblo',
    personality: ['Creativa', 'Alegre', 'Inquieta', 'Perfeccionista'],
    bio: 'Clara pinta bodegones luminosos en un pequeño taller con ventanales al este. Siempre tiene manchas de acrílico en las mangas y busca en los ramos del invernadero armonías de color que la ayuden a preparar su primera exposición.',
    writingStyle: 'Entusiasta, visual y expresivo, lleno de referencias a colores, luz y texturas.',
    favoriteFlowers: ['chrysanthemum', 'tulip', 'lavender'],
    accentColor: '#d97852',
    sealColor: '#c45f39',
    paperTint: '#fff7f0',
    portraits: buildPortraitMap('clara'),
    recurringGreetings: [
      '¡Hola! Tengo el caballete listo, dos pinceles nuevos y cero excusas: necesito un ramo que ilumine el taller.',
      'Hoy la luz entra dorada por la ventana y me dio unas ganas enormes de pintar flores frescas. ¿Me ayudas con un encargo?',
      '¡Prometo no manchar el sobre de pintura esta vez! Te dejo una idea para un ramo lleno de carácter.',
    ],
    recurringThanks: [
      '¡Oh, mira esa combinación de colores! Ya sé exactamente qué tono de ocre voy a usar para el fondo.',
      '¡Me encanta! Tiene movimiento, contraste y esa chispa natural que jamás podría inventar de memoria.',
      '¡Gracias, gracias! Si este cuadro sale bien, te debo la primera invitación a la galería.',
    ],
  },
};

export const AMELIA_CHARACTER = {
  id: 'amelia',
  name: 'Amelia',
  epithet: 'Comerciante botánica',
  isMerchant: true,
  personality: ['Curiosa', 'Entusiasta', 'Emprendedora', 'Amable'],
  bio: 'Amelia recorrió numerosos pueblos recopilando semillas poco comunes, herramientas artesanales y papeles botánicos. Regresó a Petal Valley, donde conoce a Arthur desde hace años, con la ilusión de ver florecer nuevamente las tradiciones del invernadero.',
  writingStyle: 'Cálido, entusiasta y cercano, con historias de sus viajes y pasión por la botánica.',
  favoriteFlowers: ['peony', 'hydrangea', 'lavender'],
  accentColor: '#5d8752',
  sealColor: '#4c7342',
  paperTint: '#f5f8f0',
  portraits: buildPortraitMap('amelia'),
  dialogues: {
    firstVisit:
      'Arthur me contó que estás haciendo un trabajo maravilloso con el invernadero. Tengo algunas semillas que traje de mis viajes. Quizás podamos hacer crecer algo especial juntos.',
    returning: [
      '¡Qué alegría verte por el puesto! Mira con calma las semillas, regaderas y papeles que tengo hoy.',
      'El invernadero se ve cada vez más vivo. ¿Buscas alguna semilla nueva o un detalle especial para tus ramos?',
      'Pasaba a ordenar los sobres de semillas justo cuando llegaste. Todo lo que adquieras aquí será tuyo para siempre.',
    ],
    buySeed:
      '¡Excelente elección! Ya preparé dos macetas soleadas junto a la entrada del invernadero para que broten de inmediato.',
    buyTool:
      '¡Esta regadera te va a encantar! Notarás lo cómodo que es hidratar varias plantas cercanas con un solo gesto.',
    buyStationery:
      'Qué buen ojo tienes para el detalle. Ya dejé este nuevo material disponible en tu Taller Botánico.',
    lockedLevel:
      'Todavía reservo este artículo para cuando ganes un poco más de experiencia como florista. ¡Con un par de encargos más lo tendrás listo!',
    insufficientPetals:
      'Aún te faltan algunos Pétalos para esto, pero no hay apuro: las cartas del tablón siempre traen buenas recompensas.',
    levelCongrats:
      '¡Felicitaciones por subir de nivel! Ahora tienes acceso a nuevos tesoros botánicos en el puesto.',
  },
};

export const CHARACTER_IDS = Object.keys(CHARACTER_CATALOG);

export function getCharacterById(characterId) {
  if (characterId === 'amelia') return AMELIA_CHARACTER;
  return CHARACTER_CATALOG[characterId] || null;
}

export function getAllCharacters() {
  return CHARACTER_IDS.map((id) => CHARACTER_CATALOG[id]);
}

export function getAllValleyResidents() {
  return [...getAllCharacters(), AMELIA_CHARACTER];
}

export function getCharacterPortrait(characterId, expression = PORTRAIT_ASSET_CONFIG.defaultExpression) {
  const character = getCharacterById(characterId);
  if (!character) return null;
  const safeExpr = CHARACTER_EXPRESSIONS.includes(expression)
    ? expression
    : PORTRAIT_ASSET_CONFIG.defaultExpression;
  return character.portraits[safeExpr] || character.portraits.neutral;
}
