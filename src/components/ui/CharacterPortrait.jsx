import {
  getCharacterById,
  getCharacterPortrait,
} from '../../features/characters/characterCatalog.js';

/**
 * Retrato pixel art enmarcado de un habitante de Petal Valley.
 */
export function CharacterPortrait({
  characterId,
  expression = 'neutral',
  size = 64,
  className = '',
}) {
  const character = getCharacterById(characterId);
  const src = getCharacterPortrait(characterId, expression);

  if (!character || !src) return null;

  return (
    <div
      className={`pv-npc-portrait ${className}`.trim()}
      style={{
        width: size,
        height: size,
        borderColor: character.accentColor,
      }}
    >
      <img
        src={src}
        alt={`${character.name} (${expression})`}
        width={size}
        height={size}
        draggable={false}
      />
    </div>
  );
}
