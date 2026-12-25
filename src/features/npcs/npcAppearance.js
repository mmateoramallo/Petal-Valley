/**
 * Configuraciones visuales individuales de los 5 habitantes narrativos del valle
 * (coherentes con sus retratos en `public/assets/characters/npcs/`).
 */

export const RESIDENT_APPEARANCES = {
  elena: {
    id: 'elena',
    heightScale: 0.96,
    walkSpeed: 0.85,
    activityLabel: 'Descansando junto a los bancos',
    palette: {
      skin: '#f2ccb0',
      skinShade: '#e0b394',
      hair: '#e5e0da',
      hairDark: '#c7c1ba',
      hairLight: '#f2eee9',
      eyes: '#4a3832',
      shirt: '#8a6b78', // mauve cardigan
      apron: '#f5ebd9', // cream inner blouse front
      apronTrim: '#c96f7b', // rose cameo accent
      skirt: '#6e5561',
      legs: '#d9c5b4',
      shoes: '#52382c',
    },
    accessories: {
      bun: true,
      rosePin: true,
    },
  },
  oliver: {
    id: 'oliver',
    heightScale: 1.02,
    walkSpeed: 1.05,
    activityLabel: 'Observando las flores del sendero',
    palette: {
      skin: '#f5d2b8',
      skinShade: '#e3b898',
      hair: '#6b452d',
      hairDark: '#543420',
      hairLight: '#825538',
      eyes: '#3b4a59',
      shirt: '#3f5670', // navy bookbinder vest
      apron: null,
      skirt: '#324254', // trousers
      legs: '#324254',
      shoes: '#4a3121',
    },
    accessories: {
      glasses: true,
      tie: true,
      trousers: true,
    },
  },
  violeta: {
    id: 'violeta',
    heightScale: 1.0,
    walkSpeed: 0.95,
    activityLabel: 'Estudiando especies ornamentales',
    palette: {
      skin: '#f5dfd0',
      skinShade: '#e3c4b0',
      hair: '#3a2947',
      hairDark: '#2a1d36',
      hairLight: '#4e3861',
      eyes: '#4b3061',
      shirt: '#4e3561', // deep plum elegant coat
      apron: null,
      skirt: '#3e294f',
      legs: '#3a2947',
      shoes: '#2d2038',
    },
    accessories: {
      cravat: true,
      leafClip: true,
    },
  },
  arthur: {
    id: 'arthur',
    heightScale: 1.03,
    walkSpeed: 0.82,
    activityLabel: 'Inspeccionando los jardines del valle',
    palette: {
      skin: '#e3b08a',
      skinShade: '#cf9872',
      hair: '#d9d6cf',
      hairDark: '#bfbcb4',
      hairLight: '#ece9e2',
      eyes: '#3d332a',
      shirt: '#d9c6a3', // warm gardener shirt
      apron: '#5a7849', // olive overalls bib
      apronTrim: '#48633a',
      skirt: '#4b663d', // overalls trousers
      legs: '#4b663d',
      shoes: '#4f331e',
    },
    accessories: {
      sunhat: true,
      beard: true,
      trousers: true,
    },
  },
  clara: {
    id: 'clara',
    heightScale: 0.97,
    walkSpeed: 1.15,
    activityLabel: 'Bocetando colores junto a la fuente',
    palette: {
      skin: '#fad6bd',
      skinShade: '#e8bc9e',
      hair: '#c9683c',
      hairDark: '#a84f28',
      hairLight: '#de7e50',
      eyes: '#3d6b52',
      shirt: '#d9a441', // mustard sweater
      apron: '#f5ece0', // cream artist smock
      apronTrim: '#dfd3c0',
      skirt: '#7d5a47',
      legs: '#e8c4a8',
      shoes: '#633e28',
    },
    accessories: {
      beret: true,
      paintApron: true,
    },
  },
};

export function getResidentAppearance(characterId) {
  return RESIDENT_APPEARANCES[characterId] || null;
}
