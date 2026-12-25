/**
 * Arco narrativo de Clara — La artista del pueblo (4 capítulos).
 */
export const CLARA_STORY = [
  {
    characterId: 'clara',
    chapterId: 'clara_ch1',
    chapterNumber: 1,
    title: 'Un lienzo vacío',
    summary: 'Clara busca recuperar la inspiración con una paleta cálida de flores.',
    letterText:
      '¡Hola, florista!\n\nLlevo tres días mirando un lienzo en blanco y los pinceles ya me miran con sospecha. Necesito romper el bloqueo con una explosión de tonos cálidos sobre mi mesa de trabajo. ¿Podrías preparar un ramo de entre cinco y ocho flores donde al menos cinco sean en tonos coral, amarillos o rosados? ¡Te dejo elegir las especies!\n\nCon manchas de ocre en los dedos,\nClara',
    requirements: {
      minTotalFlowers: 5,
      maxTotalFlowers: 8,
      colorTags: {
        tags: ['coral', 'yellow', 'pink'],
        minMatchingFlowers: 5,
        label: 'tonos coral, amarillos o rosados',
      },
    },
    rewards: { petals: 105, xp: 50, affinity: 20 },
    requiredPreviousChapters: [],
    minLevel: 1,
    acceptDialogue: {
      text: '¡Genial! Apenas lo tenga frente al caballete prometo dar la primera pincelada sin pensarlo dos veces.',
      expression: 'happy',
    },
    deliveryDialogue: {
      text: '¡Oh, sí! ¡Mira esa calidez! Ya estoy viendo exactamente cómo mezclar el cadmio y el coral en mi paleta. ¡Me devolviste las ganas de pintar!',
      expression: 'happy',
    },
    followUpLetter: {
      id: 'letter_clara_ch1',
      title: 'Primer boceto terminado',
      expression: 'happy',
      text: '¡Hola!\n\n¡Adiós lienzo vacío! Estuve pintando hasta que se fue la luz natural. Tu ramo iluminó todo el taller y el primer estudio de color quedó vibrante.\n\nClara',
    },
    nextChapterId: 'clara_ch2',
  },
  {
    characterId: 'clara',
    chapterId: 'clara_ch2',
    chapterNumber: 2,
    title: 'Colores del atardecer',
    summary: 'Quiere pintar un bodegón inspirado en los atardeceres dorados del valle.',
    letterText:
      '¡Hola de nuevo!\n\nEstoy trabajando en el cuadro central de mi serie sobre la luz del valle al caer la tarde. Quiero usar un ramo real como modelo vivo: entre seis y diez flores que incluyan al menos dos crisantemos coral, dos tulipanes dorados y dos girasoles. Quiero capturar esa sensación de sol tibio antes del anochecer.\n\n¡Mil gracias!\nClara',
    requirements: {
      minTotalFlowers: 6,
      maxTotalFlowers: 10,
      minSpecies: { chrysanthemum: 2, tulip: 2, sunflower: 2 },
    },
    rewards: { petals: 160, xp: 75, affinity: 22 },
    requiredPreviousChapters: ['clara_ch1'],
    minLevel: 1,
    acceptDialogue: {
      text: 'Voy a acomodar la mesa junto a la ventana del oeste para que el sol toque justo los pétalos cuando me lo entregues.',
      expression: 'neutral',
    },
    deliveryDialogue: {
      text: '¡Es un atardecer entero dentro de un ramo! Las texturas de los crisantemos junto al amarillo de los girasoles son un sueño para pintar. ¡Gracias!',
      expression: 'emotional',
    },
    followUpLetter: {
      id: 'letter_clara_ch2',
      title: 'Luz de las seis de la tarde',
      expression: 'happy',
      text: '¡Querido florista!\n\n«Atardecer en el invernadero» ya está secándose en el bastidor. Es el primer cuadro de toda la serie con el que no quise corregir nada al día siguiente.\n\nClara',
    },
    nextChapterId: 'clara_ch3',
  },
  {
    characterId: 'clara',
    chapterId: 'clara_ch3',
    chapterNumber: 3,
    title: 'Algo completamente distinto',
    summary: 'Busca sorprenderse con un ramo creativo de al menos cuatro especies a tu gusto.',
    letterText:
      '¡Hola, artista de las flores!\n\nQuiero salir de mi zona de confort y pintar una composición que yo jamás habría planeado. Sorpréndeme con un ramo libre de entre siete y doce flores que combine al menos cuatro especies diferentes. Juega con alturas, ángulos y contrastes como tú prefieras: ¡confío en tu ojo creativo!\n\nEmocionada,\nClara',
    requirements: {
      minTotalFlowers: 7,
      maxTotalFlowers: 12,
      minUniqueSpecies: 4,
    },
    rewards: { petals: 205, xp: 95, affinity: 25 },
    requiredPreviousChapters: ['clara_ch2'],
    minLevel: 2,
    acceptDialogue: {
      text: '¡Me encanta no saber qué vas a inventar! Seguro me obligas a mezclar colores nuevos en la paleta.',
      expression: 'happy',
    },
    deliveryDialogue: {
      text: '¡Guau, jamás se me habría ocurrido combinarlas así y funciona de maravilla! Tiene ritmo, sorpresa y muchísima personalidad. ¡Qué inspiración!',
      expression: 'emotional',
    },
    followUpLetter: {
      id: 'letter_clara_ch3',
      title: 'El cuadro más valiente',
      expression: 'happy',
      text: '¡Hola!\n\nEse ramo me dio el empujón que me faltaba: ¡acabo de reservar la sala del centro cultural para mi primera exposición! Prepárate, porque voy a necesitar una obra maestra floral para la entrada.\n\nClara',
    },
    nextChapterId: 'clara_ch4',
  },
  {
    characterId: 'clara',
    chapterId: 'clara_ch4',
    chapterNumber: 4,
    title: 'La primera exposición',
    summary: 'Clara inaugura su primera exposición y encarga el ramo protagonista de la entrada.',
    letterText:
      '¡Por fin llegó el día!\n\nEste sábado abro las puertas de mi primera exposición en Petal Valley y casi todos los cuadros nacieron mirando flores de tu invernadero. Quiero que lo primero que vean los visitantes al entrar sea un ramo espectacular creado por ti: entre doce y quince flores, con al menos cinco especies diferentes.\n\n¡Nos vemos en la inauguración!\nClara',
    requirements: {
      minTotalFlowers: 12,
      maxTotalFlowers: 15,
      minUniqueSpecies: 5,
    },
    rewards: { petals: 330, xp: 160, affinity: 38 },
    requiredPreviousChapters: ['clara_ch3'],
    minLevel: 3,
    acceptDialogue: {
      text: 'Siento que esta exposición también es un poquito tuya. ¡Gracias por ayudarme a ver el valle con ojos nuevos!',
      expression: 'emotional',
    },
    deliveryDialogue: {
      text: '¡Me dejaste sin aliento! Parece un cuadro vivo que salió del marco para recibir a la gente. No podría haber imaginado una mejor manera de inaugurar mi primera exposición.',
      expression: 'emotional',
    },
    followUpLetter: {
      id: 'letter_clara_ch4',
      title: 'Invitación especial y aplausos',
      expression: 'happy',
      text: '¡Querido amigo florista!\n\nLa inauguración estuvo llena de vecinos, sonrisas y preguntas sobre el ramo de la entrada. En el catálogo puse una dedicatoria especial: «Al invernadero de Petal Valley, donde nacen los colores más sinceros». ¡Gracias por creer en mi arte!\n\nCon todo cariño,\nClara',
    },
    nextChapterId: null,
  },
];
