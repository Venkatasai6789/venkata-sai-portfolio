import type { SkillGroup } from '../data/portfolio';

interface SkillsCategoryVisualProps {
  group: SkillGroup;
  isDefault: boolean;
}

/**
 * Pure 4:5 Melon-inspired poster layer inside `.pfx__l`.
 * Contains strictly the opaque category poster `<img>` with zero overlay chrome,
 * buttons, icons, or numbers so the WebGL ember burn-through operates cleanly.
 */
export function SkillsCategoryVisual({ group, isDefault }: SkillsCategoryVisualProps) {
  return (
    <span
      className={`pfx__l skills-peek-layer${isDefault ? ' is-on' : ''}`}
      data-slug={group.id}
      data-tone={group.posterTone}
    >
      <img
        src={group.posterImage.src}
        alt={group.posterImage.alt}
        width={group.posterImage.width}
        height={group.posterImage.height}
        loading="eager"
        decoding="sync"
        fetchPriority="high"
        draggable={false}
        className="hb-img"
      />
    </span>
  );
}
