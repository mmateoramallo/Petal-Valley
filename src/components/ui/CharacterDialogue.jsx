import { getCharacterById } from '../../features/characters/characterCatalog.js';
import { CharacterPortrait } from './CharacterPortrait.jsx';

/**
 * Cuadro de diálogo cálido con retrato pixel art, nombre y texto narrativo.
 */
export function CharacterDialogue({
  characterId,
  expression = 'neutral',
  text,
  badge = null,
  portraitSize = 68,
}) {
  const character = getCharacterById(characterId);
  if (!character) return null;

  return (
    <div
      className="pv-npc-dialogue"
      style={{ '--npc-accent': character.accentColor }}
    >
      <CharacterPortrait
        characterId={characterId}
        expression={expression}
        size={portraitSize}
      />
      <div className="pv-npc-dialogue-body">
        <div className="pv-npc-dialogue-header">
          <strong>{character.name}</strong>
          <span className="pv-npc-dialogue-epithet">{character.epithet}</span>
          {badge && <span className="pv-npc-dialogue-badge">{badge}</span>}
        </div>
        <p className="pv-npc-dialogue-text">«{text}»</p>
      </div>
    </div>
  );
}
