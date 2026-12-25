/**
 * Arco narrativo de Arthur — El viejo jardinero (4 capítulos).
 */
export const ARTHUR_STORY = [
  {
    characterId: 'arthur',
    chapterId: 'arthur_ch1',
    chapterNumber: 1,
    title: 'El primer brote',
    summary: 'Arthur celebra el renacer del invernadero con un ramo clásico y luminoso.',
    letterText:
      '¡Hola, vecino de la tierra fértil!\n\nVer humo tibio en la chimenea y luz entrando por los vidrios del invernadero me alegró la semana entera. Cuando uno empieza una etapa nueva conviene celebrarla con flores francas y sin rodeos: dos girasoles alegres y tres margaritas silvestres. Así inauguro oficialmente tu tablón.\n\nCon una sonrisa,\nArthur',
    requirements: {
      exactSpecies: { sunflower: 2, daisy: 3 },
    },
    rewards: { petals: 85, xp: 45, affinity: 20 },
    requiredPreviousChapters: [],
    minLevel: 1,
    acceptDialogue: {
      text: '¡Esa es la actitud! Recuerda que un buen riego temprano despierta cualquier brote dormido.',
      expression: 'happy',
    },
    deliveryDialogue: {
      text: '¡Ja! Mira esos girasoles bien erguidos y esas margaritas frescas. Si así empiezas, este invernadero va a ser el orgullo de todo Petal Valley.',
      expression: 'happy',
    },
    followUpLetter: {
      id: 'letter_arthur_ch1',
      title: 'Un brindis de té en el porche',
      expression: 'happy',
      text: '¡Colega!\n\nPuse tu ramo en la jarra de barro del porche y el sol le dio toda la mañana. Consejo de jardinero viejo: cuando dudes qué regar primero, escucha al invernadero; las hojas siempre avisan.\n\nArthur',
    },
    nextChapterId: 'arthur_ch2',
  },
  {
    characterId: 'arthur',
    chapterId: 'arthur_ch2',
    chapterNumber: 2,
    title: 'Semillas de otros tiempos',
    summary: 'Recuerda una vieja tradición otoñal del valle que comenzaba con flores doradas y coral.',
    letterText:
      'Buen día, amigo:\n\nCuando era joven, al terminar la siembra intercambiábamos pequeños ramos entre vecinos para desearnos buenas cosechas. Siempre mezclábamos girasoles con crisantemos coral porque parecían guardar el calor del sol. ¿Me ayudas a revivir esa costumbre con tres girasoles y tres crisantemos coral?\n\nSaludos,\nArthur',
    requirements: {
      exactSpecies: { sunflower: 3, chrysanthemum: 3 },
    },
    rewards: { petals: 135, xp: 65, affinity: 22 },
    requiredPreviousChapters: ['arthur_ch1'],
    minLevel: 1,
    acceptDialogue: {
      text: 'Las tradiciones no se pierden si alguien vuelve a plantarlas. Me da gusto ver que sigues cuidando los canteros con tanta calma.',
      expression: 'neutral',
    },
    deliveryDialogue: {
      text: '¡Exactamente los colores que recordaba! Dan ganas de sentarse bajo un árbol a contar historias de cosechas antiguas. Gracias por mantener viva la costumbre.',
      expression: 'emotional',
    },
    followUpLetter: {
      id: 'letter_arthur_ch2',
      title: 'Las buenas costumbres vuelven',
      expression: 'neutral',
      text: 'Querido colega:\n\nRepartí un par de tallos con los vecinos de la esquina y todos preguntaron por tu invernadero. Parece que el valle tenía ganas de volver a compartir flores.\n\nArthur',
    },
    nextChapterId: 'arthur_ch3',
  },
  {
    characterId: 'arthur',
    chapterId: 'arthur_ch3',
    chapterNumber: 3,
    title: 'El festival de las flores',
    summary: 'Arthur necesita una composición festiva de diez flores para el encuentro del pueblo.',
    letterText:
      '¡Buenas noticias, florista!\n\nEste domingo organizamos una merienda comunitaria en la plaza del valle, con música tranquila y mesas largas de madera. Me encargaron el centro de mesa principal y pensé enseguida en ti: diez flores en total, combinando al menos cuatro especies distintas para que represente a todo el pueblo.\n\nUn abrazo fuerte,\nArthur',
    requirements: {
      minTotalFlowers: 10,
      maxTotalFlowers: 10,
      minUniqueSpecies: 4,
    },
    rewards: { petals: 225, xp: 110, affinity: 25 },
    requiredPreviousChapters: ['arthur_ch2'],
    minLevel: 2,
    acceptDialogue: {
      text: 'Mezcla los colores sin miedo; una plaza feliz siempre agradece un ramo generoso y variado.',
      expression: 'happy',
    },
    deliveryDialogue: {
      text: '¡Qué belleza! Va a robarse todas las miradas en la mesa larga. Más de uno va a querer acercarse a olerlo antes siquiera de probar las tartas.',
      expression: 'happy',
    },
    followUpLetter: {
      id: 'letter_arthur_ch3',
      title: 'Aplausos en la plaza',
      expression: 'happy',
      text: '¡Amigo florista!\n\nLa merienda fue un éxito rotundo y tu centro de mesa se llevó todos los elogios. Hasta los pájaros se acercaron a curiosear entre los pétalos.\n\nArthur',
    },
    nextChapterId: 'arthur_ch4',
  },
  {
    characterId: 'arthur',
    chapterId: 'arthur_ch4',
    chapterNumber: 4,
    title: 'Lo que dejamos crecer',
    summary: 'Arthur quiere agradecer tu dedicación con un último encargo que celebre la naturaleza del valle.',
    letterText:
      'Querido colega:\n\nHace años me preguntaba quién cuidaría con paciencia las flores del valle cuando mis manos ya no dieran abasto. Hoy miro tu invernadero y me quedo en paz. Para cerrar este ciclo quiero encargarte un ramo representativo de nuestra tierra: entre diez y catorce flores, con al menos dos girasoles, dos margaritas, dos lavandas y cinco especies diferentes en total.\n\nCon orgullo sincero,\nArthur',
    requirements: {
      minTotalFlowers: 10,
      maxTotalFlowers: 14,
      minSpecies: { sunflower: 2, daisy: 2, lavender: 2 },
      minUniqueSpecies: 5,
    },
    rewards: { petals: 300, xp: 150, affinity: 38 },
    requiredPreviousChapters: ['arthur_ch3'],
    minLevel: 3,
    acceptDialogue: {
      text: 'No hace falta apurarse. Las cosas que dejan huella crecen despacio, igual que los mejores jardines.',
      expression: 'emotional',
    },
    deliveryDialogue: {
      text: 'Uno pasa la vida plantando semillas sin saber siempre quién verá el jardín florecer… y hoy me toca la dicha de verlo en tus manos. Gracias por honrar este oficio, amigo.',
      expression: 'emotional',
    },
    followUpLetter: {
      id: 'letter_arthur_ch4',
      title: 'Carta de reconocimiento del valle',
      expression: 'emotional',
      text: 'Querido guardián del invernadero:\n\nGuarda esta carta en tu diario cuando tengas un día cansado: el trabajo silencioso de regar, esperar y regalar belleza cambia un pueblo entero mucho más de lo que parece. Cuando abra el Mercado Botánico, te prometo conseguirte las mejores semillas y herramientas que conozco.\n\nSiempre tu amigo,\nArthur',
    },
    nextChapterId: null,
  },
];
