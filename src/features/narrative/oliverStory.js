/**
 * Arco narrativo de Oliver — El romántico del valle (4 capítulos).
 */
export const OLIVER_STORY = [
  {
    characterId: 'oliver',
    chapterId: 'oliver_ch1',
    chapterNumber: 1,
    title: 'La primera cita',
    summary: 'Oliver quiere sorprender a alguien especial con un ramo sencillo y delicado.',
    letterText:
      'Hola…\n\nEspero no molestar con esta nota. Este viernes voy a caminar por el mirador con alguien muy especial y quisiera llevarle flores, pero me da miedo elegir algo demasiado exagerado y ponerme todavía más nervioso. Pensé que dos tulipanes dorados y tres lirios blancos serían sencillos y sinceros. ¿Te parece buena idea?\n\nGracias de antemano,\nOliver',
    requirements: {
      exactSpecies: { tulip: 2, white_lily: 3 },
    },
    rewards: { petals: 95, xp: 45, affinity: 20 },
    requiredPreviousChapters: [],
    minLevel: 1,
    acceptDialogue: {
      text: '¡Qué alivio que aceptaras! Prometo no apretar el ramo demasiado fuerte mientras camino hacia el mirador.',
      expression: 'neutral',
    },
    deliveryDialogue: {
      text: 'Es justo lo que imaginaba… delicado, sereno y nada presuntuoso. Ojalá me salga la voz tan bien como te salió este ramo. ¡Muchas gracias!',
      expression: 'happy',
    },
    followUpLetter: {
      id: 'letter_oliver_ch1',
      title: 'Posdata desde el mirador',
      expression: 'happy',
      text: 'Hola de nuevo:\n\nSolo quería contarte que sonrió apenas vio los lirios blancos. Caminamos hasta que empezó a caer la tarde y casi ni me trabé al hablar. Definitivamente tu ramo me dio suerte.\n\nOliver',
    },
    nextChapterId: 'oliver_ch2',
  },
  {
    characterId: 'oliver',
    chapterId: 'oliver_ch2',
    chapterNumber: 2,
    title: 'Las palabras que faltaban',
    summary: 'Su primera cita fue maravillosa y ahora quiere acompañar una carta escrita a mano.',
    letterText:
      'Hola, amigo florista:\n\nAl final sí me animé a escribir una carta completa sin tachar la mitad de las líneas. Quiero entregarla mañana junto a un ramo pequeño que hable de cariño y calma: tres rosas de terciopelo y dos espigas de lavanda aromática. Siento que juntas dicen todo lo que a veces me quedo mirando en silencio.\n\nCon gratitud,\nOliver',
    requirements: {
      exactSpecies: { rose: 3, lavender: 2 },
    },
    rewards: { petals: 115, xp: 55, affinity: 22 },
    requiredPreviousChapters: ['oliver_ch1'],
    minLevel: 1,
    acceptDialogue: {
      text: 'Ya guardé la carta en un sobre limpio. Con tus rosas y lavandas creo que esta vez sí me animo a entregarla sin dar media vuelta.',
      expression: 'emotional',
    },
    deliveryDialogue: {
      text: 'Huele increíble… la lavanda suaviza las rosas de una manera preciosa. Gracias por ayudarme a decir lo que llevaba tanto tiempo guardando.',
      expression: 'happy',
    },
    followUpLetter: {
      id: 'letter_oliver_ch2',
      title: 'La carta ya tiene respuesta',
      expression: 'happy',
      text: '¡Hola!\n\nEntregué la carta junto al ramo y ayer encontré una respuesta debajo de mi puerta, con una ramita de tu lavanda adentro. Creo que nunca había guardado un sobre con tanto cuidado.\n\nOliver',
    },
    nextChapterId: 'oliver_ch3',
  },
  {
    characterId: 'oliver',
    chapterId: 'oliver_ch3',
    chapterNumber: 3,
    title: 'Un año de pequeñas cosas',
    summary: 'Festeja su primer aniversario con una composición que une sus flores favoritas.',
    letterText:
      'Querido florista:\n\nParece mentira, pero ya pasó un año desde aquella caminata por el mirador. Hemos coleccionado meriendas bajo la lluvia, libros prestados y decenas de paseos por el valle. Para celebrar nuestro aniversario quiero un ramo más abundante que reúna las flores de nuestra historia: cuatro tulipanes, tres rosas y dos lirios blancos.\n\nUn saludo enorme,\nOliver',
    requirements: {
      exactSpecies: { tulip: 4, rose: 3, white_lily: 2 },
    },
    rewards: { petals: 195, xp: 95, affinity: 25 },
    requiredPreviousChapters: ['oliver_ch2'],
    minLevel: 2,
    acceptDialogue: {
      text: 'Cuando miro hacia atrás me doy cuenta de que tus flores estuvieron presentes en cada momento importante de este año.',
      expression: 'happy',
    },
    deliveryDialogue: {
      text: '¡Es una maravilla! Ver los tulipanes, las rosas y los lirios juntos parece resumir todo un año de pequeñas alegrías. Te debo muchísimo.',
      expression: 'emotional',
    },
    followUpLetter: {
      id: 'letter_oliver_ch3',
      title: 'Un brindis tranquilo',
      expression: 'happy',
      text: 'Querido florista:\n\nEl ramo ocupó el lugar de honor toda la noche. Me dijo que nadie en el valle combina las flores como tú, y no pude estar más de acuerdo.\n\nOliver',
    },
    nextChapterId: 'oliver_ch4',
  },
  {
    characterId: 'oliver',
    chapterId: 'oliver_ch4',
    chapterNumber: 4,
    title: 'Una pregunta importante',
    summary: 'Oliver quiere dar un paso inolvidable y necesita un ramo excepcional y elegante.',
    letterText:
      'Querido amigo:\n\nMe tiembla un poco el pulso mientras escribo esto, pero esta vez no voy a tachar nada. Voy a hacer la pregunta más importante de mi vida en el mismo mirador donde empezó todo. Necesito un ramo inolvidable de entre doce y quince flores, que incluya al menos cuatro rosas, tres lirios blancos y tres tulipanes, envuelto en papel Crema Lino o Rosa Suave.\n\nDeséame suerte,\nOliver',
    requirements: {
      minTotalFlowers: 12,
      maxTotalFlowers: 15,
      minSpecies: { rose: 4, white_lily: 3, tulip: 3 },
      wrapping: ['cream', 'pink'],
    },
    rewards: { petals: 340, xp: 165, affinity: 40 },
    requiredPreviousChapters: ['oliver_ch3'],
    minLevel: 3,
    acceptDialogue: {
      text: 'Gracias por acompañarme también en esto. Prometo escribirte apenas vuelva del mirador para contarte qué pasó.',
      expression: 'emotional',
    },
    deliveryDialogue: {
      text: 'No tengo palabras… es el ramo más hermoso que vi en mi vida. Respiro hondo, camino hacia el mirador y pase lo que pase, gracias por haber creído siempre en mis cartas.',
      expression: 'emotional',
    },
    followUpLetter: {
      id: 'letter_oliver_ch4',
      title: '¡Dijo que sí!',
      expression: 'happy',
      text: '¡Querido amigo florista!\n\nTe escribo con la peor caligrafía de mi vida porque todavía no puedo dejar de sonreír: ¡dijo que sí! Cuando abrí el envoltorio bajo las luces del atardecer, ni siquiera hicieron falta los discursos que había ensayado. Gracias por ser parte de nuestra historia desde la primera flor.\n\nCon inmensa gratitud,\nOliver',
    },
    nextChapterId: null,
  },
];
