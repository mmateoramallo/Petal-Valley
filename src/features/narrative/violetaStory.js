/**
 * Arco narrativo de Violeta — La coleccionista botánica (4 capítulos).
 */
export const VIOLETA_STORY = [
  {
    characterId: 'violeta',
    chapterId: 'violeta_ch1',
    chapterNumber: 1,
    title: 'La flor entre las sombras',
    summary: 'Violeta busca ejemplares frescos de lirio araña rojo para sus ilustraciones.',
    letterText:
      'Estimado florista:\n\nHe oído que en tu invernadero cultivas Lycoris radiata, el lirio araña rojo. Pocas personas tienen paciencia para cuidar sus pétalos curvados y sus estambres largos. Quisiera estudiar dos ejemplares frescos acompañados de dos lavandas aromáticas para contrastar sus pigmentos bajo la luz de mi escritorio.\n\nAtentamente,\nVioleta',
    requirements: {
      exactSpecies: { red_spider_lily: 2, lavender: 2 },
    },
    rewards: { petals: 100, xp: 50, affinity: 20 },
    requiredPreviousChapters: [],
    minLevel: 1,
    acceptDialogue: {
      text: 'Excelente. Aprecio mucho a quienes observan las flores con calma y no solo por su tamaño.',
      expression: 'neutral',
    },
    deliveryDialogue: {
      text: 'Fascinante… la curvatura de los pétalos está intacta y el contraste con la lavanda es casi musical. Has ganado mi respeto desde el primer encargo.',
      expression: 'happy',
    },
    followUpLetter: {
      id: 'letter_violeta_ch1',
      title: 'Lámina n.º 14: Lycoris radiata',
      expression: 'neutral',
      text: 'Estimado florista:\n\nTerminé el boceto a tinta al caer la noche. Anoté en el margen que los ejemplares de Petal Valley poseen un carmín más profundo que cualquier referencia de archivo. Volveré a escribirte pronto.\n\nVioleta',
    },
    nextChapterId: 'violeta_ch2',
  },
  {
    characterId: 'violeta',
    chapterId: 'violeta_ch2',
    chapterNumber: 2,
    title: 'El lenguaje silencioso',
    summary: 'Desea una composición que simbolice a la vez el recuerdo y la esperanza.',
    letterText:
      'Estimado florista:\n\nEn mis cuadernos antiguos encontré un ensayo sobre cómo distintas culturas combinaban flores para expresar emociones opuestas sin contradecirse. Quisiera comprobar ese equilibrio en persona: dos lirios araña rojos para la memoria, tres crisantemos coral para la serenidad y dos lirios blancos para la esperanza.\n\nSaludos cordiales,\nVioleta',
    requirements: {
      exactSpecies: { red_spider_lily: 2, chrysanthemum: 3, white_lily: 2 },
    },
    rewards: { petals: 175, xp: 85, affinity: 22 },
    requiredPreviousChapters: ['violeta_ch1'],
    minLevel: 1,
    acceptDialogue: {
      text: 'Será un estudio interesante. Cuando las flores dialogan entre sí, rara vez sobra una sola palabra.',
      expression: 'neutral',
    },
    deliveryDialogue: {
      text: 'Qué armonía tan inesperada… el rojo intenso no apaga la pureza del lirio blanco, sino que la vuelve más nítida. Es una lección silenciosa de equilibrio.',
      expression: 'emotional',
    },
    followUpLetter: {
      id: 'letter_violeta_ch2',
      title: 'Notas sobre simbolismo',
      expression: 'emotional',
      text: 'Estimado florista:\n\nPasé horas observando tu composición antes de prensar una muestra. A veces olvidamos que estudiar la naturaleza también es una forma de acompañarnos en la soledad.\n\nVioleta',
    },
    nextChapterId: 'violeta_ch3',
  },
  {
    characterId: 'violeta',
    chapterId: 'violeta_ch3',
    chapterNumber: 3,
    title: 'El herbario incompleto',
    summary: 'Necesita una selección variada de al menos cinco especies para su herbario.',
    letterText:
      'Querido colega:\n\nMi herbario del valle tiene varias páginas en blanco esperando muestras comparativas de tallo, hoja y corola. ¿Podrías reunir una selección libre de al menos seis flores que incluya como mínimo cinco especies distintas? Confío en tu criterio botánico para elegir los ejemplares más representativos.\n\nCordialmente,\nVioleta',
    requirements: {
      minTotalFlowers: 6,
      minUniqueSpecies: 5,
    },
    rewards: { petals: 210, xp: 100, affinity: 25 },
    requiredPreviousChapters: ['violeta_ch2'],
    minLevel: 2,
    acceptDialogue: {
      text: 'Me entusiasma ver qué especies decides reunir. Un buen herbario siempre refleja la mirada de quien recolectó las flores.',
      expression: 'happy',
    },
    deliveryDialogue: {
      text: 'Una selección soberbia. Cada especie aporta una textura y un aroma diferentes; mis páginas finalmente cobran vida. Gracias por tu rigor y tu sensibilidad.',
      expression: 'happy',
    },
    followUpLetter: {
      id: 'letter_violeta_ch3',
      title: 'Páginas completas',
      expression: 'happy',
      text: 'Querido colega:\n\nClasifiqué cada tallo con su fecha y origen. Solo me queda un capítulo final para cerrar este volumen sobre la flora de Petal Valley, y sé exactamente a quién pedirle ayuda.\n\nVioleta',
    },
    nextChapterId: 'violeta_ch4',
  },
  {
    characterId: 'violeta',
    chapterId: 'violeta_ch4',
    chapterNumber: 4,
    title: 'Los secretos del valle',
    summary: 'Violeta encarga una composición magistral que reúna las ocho especies del invernadero.',
    letterText:
      'Querido amigo y guardián botánico:\n\nPara la lámina final de mi cuaderno quiero retratar la riqueza completa de nuestro invernadero en un solo ramo. Te encargo una composición que incluya las ocho especies disponibles en Petal Valley. A cambio, compartiré contigo una anotación especial de mi diario botánico sobre el origen de estas tierras.\n\nCon profunda estima,\nVioleta',
    requirements: {
      minTotalFlowers: 8,
      minUniqueSpecies: 8,
    },
    rewards: { petals: 320, xp: 155, affinity: 38 },
    requiredPreviousChapters: ['violeta_ch3'],
    minLevel: 3,
    acceptDialogue: {
      text: 'Reunir las ocho especies en armonía es todo un arte. Tómate el tiempo necesario; esta lámina merece ser recordada.',
      expression: 'emotional',
    },
    deliveryDialogue: {
      text: 'Extraordinario… las ocho especies conviven como si siempre hubieran pertenecido al mismo paisaje. No solo eres florista: eres custodio de la memoria viva del valle.',
      expression: 'emotional',
    },
    followUpLetter: {
      id: 'letter_violeta_ch4',
      title: 'Anotación del diario botánico',
      expression: 'happy',
      text: 'Extracto del Diario Botánico de Violeta:\n\n«Se dice que Petal Valley conserva su microclima sereno porque sus primeros habitantes plantaron flores no para competir, sino para regalar. Hoy comprobé que esa tradición sigue viva en el invernadero central, donde las ocho especies florecen juntas gracias a manos pacientes.»\n\nGracias por permitirme documentar este milagro cotidiano.\n— Violeta',
    },
    nextChapterId: null,
  },
];
