/**
 * Arco narrativo de Elena — La guardiana de los recuerdos (4 capítulos).
 */
export const ELENA_STORY = [
  {
    characterId: 'elena',
    chapterId: 'elena_ch1',
    chapterNumber: 1,
    title: 'Cuarenta primaveras',
    summary: 'Elena encontró una vieja fotografía de su primera cita y sueña con recrear aquel ramo.',
    letterText:
      'Querido florista:\n\nEsta mañana, ordenando un cajón antiguo, encontré una fotografía doblada de nuestra primera cita junto al puente del valle. En ella sostengo un ramo sencillo que olía a lluvia y a primavera. Mañana cumplimos cuarenta años desde aquella tarde y me haría muy feliz volver a ver esas flores sobre la mesa: tres rosas de terciopelo y dos margaritas silvestres.\n\nCon cariño,\nElena',
    requirements: {
      exactSpecies: { rose: 3, daisy: 2 },
    },
    rewards: { petals: 90, xp: 45, affinity: 20 },
    requiredPreviousChapters: [],
    minLevel: 1,
    acceptDialogue: {
      text: 'Gracias por tomarte el tiempo de leer mi carta. No hace falta prisa; los recuerdos buenos siempre saben esperar.',
      expression: 'happy',
    },
    deliveryDialogue: {
      text: 'Son casi idénticas a las flores de aquella fotografía. Hay recuerdos que permanecen intactos durante años, esperando solamente una pequeña señal para volver. Hoy esa señal fueron estas flores. Gracias, querido florista.',
      expression: 'emotional',
    },
    followUpLetter: {
      id: 'letter_elena_ch1',
      title: 'Sobre la mesa del comedor',
      expression: 'happy',
      text: 'Querido florista:\n\nAnoche cenamos con tu ramo en el centro de la mesa y la fotografía apoyada contra el jarrón. Nos reímos recordando lo nerviosos que estábamos aquel día. Gracias por devolvernos una tarde entera con cinco flores.\n\nElena',
    },
    nextChapterId: 'elena_ch2',
  },
  {
    characterId: 'elena',
    chapterId: 'elena_ch2',
    chapterNumber: 2,
    title: 'El jardín de mi infancia',
    summary: 'Un aroma en la brisa le recordó las flores que cultivaba su madre.',
    letterText:
      'Querido florista:\n\nHoy sopló viento del norte y me trajo el recuerdo del patio de mi madre. Ella siempre decía que una casa sin sol en los floreros se olvida de sonreír, por eso llenaba la cocina de margaritas y girasoles recién cortados. ¿Podrías prepararme un ramo con tres margaritas y dos girasoles para traer un pedacito de aquella cocina hasta hoy?\n\nUn abrazo,\nElena',
    requirements: {
      exactSpecies: { daisy: 3, sunflower: 2 },
    },
    rewards: { petals: 110, xp: 55, affinity: 22 },
    requiredPreviousChapters: ['elena_ch1'],
    minLevel: 1,
    acceptDialogue: {
      text: 'Qué alegría saber que estás cultivando girasoles. Mi madre habría pasado horas conversando contigo en tu invernadero.',
      expression: 'neutral',
    },
    deliveryDialogue: {
      text: '¡Qué luminoso quedó! Apenas lo acerqué sentí que volvía a escuchar la tetera silbando en la cocina de mi infancia. Tienes un don muy especial para cuidar las cosas sencillas.',
      expression: 'happy',
    },
    followUpLetter: {
      id: 'letter_elena_ch2',
      title: 'Pétalos en el alféizar',
      expression: 'neutral',
      text: 'Querido florista:\n\nDejé el ramo junto a la ventana del jardín y hasta los vecinos se detuvieron a mirar los girasoles. Prensé una pequeña margarita en mi libro de recetas, al lado de la letra de mi madre.\n\nElena',
    },
    nextChapterId: 'elena_ch3',
  },
  {
    characterId: 'elena',
    chapterId: 'elena_ch3',
    chapterNumber: 3,
    title: 'Una visita inesperada',
    summary: 'Sus nietos regresan al valle después de mucho tiempo y quiere recibirlos con alegría.',
    letterText:
      'Querido florista:\n\n¡Recibí un telegrama esta mañana! Mis nietos vienen a pasar el fin de semana al valle después de casi un año lejos. Ya puse a hornear galletas de canela, pero quiero que la entrada de la casa los reciba llena de color. Pensé en tres crisantemos coral, dos tulipanes dorados y dos margaritas.\n\nCon mucha ilusión,\nElena',
    requirements: {
      exactSpecies: { chrysanthemum: 3, tulip: 2, daisy: 2 },
    },
    rewards: { petals: 165, xp: 80, affinity: 25 },
    requiredPreviousChapters: ['elena_ch2'],
    minLevel: 2,
    acceptDialogue: {
      text: 'Cuando lleguen por el sendero y vean estas flores en la entrada, sabrán enseguida que la casa los estaba esperando.',
      expression: 'happy',
    },
    deliveryDialogue: {
      text: '¡Oh, es precioso! Los tonos coral y dorado parecen una bienvenida hecha de luz. Ya me imagino la cara de los chicos apenas abran la puerta. Gracias de corazón.',
      expression: 'happy',
    },
    followUpLetter: {
      id: 'letter_elena_ch3',
      title: 'Risas en el pasillo',
      expression: 'happy',
      text: 'Querido florista:\n\nLa casa estuvo llena de carreras, cuentos y preguntas sobre quién había hecho un ramo tan bonito. Les hablé de tu invernadero; la próxima vez que vengan quieren pasar a ver tus flores.\n\nElena',
    },
    nextChapterId: 'elena_ch4',
  },
  {
    characterId: 'elena',
    chapterId: 'elena_ch4',
    chapterNumber: 4,
    title: 'La caja de los recuerdos',
    summary: 'Elena desea un ramo especial de diez flores que reúna las historias compartidas.',
    letterText:
      'Querido amigo florista:\n\nAyer abrí mi caja de recuerdos y me di cuenta de que, entre las cartas viejas, ahora también guardo las etiquetas de tus ramos. Me ayudaste a revivir tantas etapas de mi vida que quisiera encargarte una composición especial de diez flores: al menos dos rosas, dos margaritas, dos girasoles y dos lirios blancos, y las dos flores restantes a tu libre elección, como firma de nuestra amistad.\n\nSiempre agradecida,\nElena',
    requirements: {
      minTotalFlowers: 10,
      maxTotalFlowers: 10,
      minSpecies: { rose: 2, daisy: 2, sunflower: 2, white_lily: 2 },
    },
    rewards: { petals: 280, xp: 140, affinity: 35 },
    requiredPreviousChapters: ['elena_ch3'],
    minLevel: 3,
    acceptDialogue: {
      text: 'Confío plenamente en tu criterio para las flores que quieras sumar. Cada detalle que eliges tiene su propia calidez.',
      expression: 'emotional',
    },
    deliveryDialogue: {
      text: 'Mirar este ramo es como pasar las páginas de toda una vida feliz. No solo me trajiste recuerdos antiguos: también me regalaste recuerdos nuevos en este valle. Gracias por estar aquí.',
      expression: 'emotional',
    },
    followUpLetter: {
      id: 'letter_elena_ch4',
      title: 'Una nueva página en la caja',
      expression: 'emotional',
      text: 'Querido florista:\n\nHoy guardé un pétalo de cada flor de tu ramo dentro de mi caja de recuerdos, junto a una nota nueva que dice: «Las historias más bonitas también florecen en el presente». Siempre tendrás una taza de té esperándote en casa.\n\nCon todo mi cariño,\nElena',
    },
    nextChapterId: null,
  },
];
