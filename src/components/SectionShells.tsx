import { AboutSection } from './AboutSection';
import { CurtainFooterShell } from './CurtainFooterShell';
import { ExperienceAchievementsSection } from './ExperienceAchievementsSection';
import { GallerySection } from './GallerySection';
import { SelectedProjectsSection } from './SelectedProjectsSection';
import { SkillsSection } from './SkillsSection';

export function SectionShells() {
  return (
    <CurtainFooterShell>
      <AboutSection />

      <SelectedProjectsSection />

      <ExperienceAchievementsSection />

      <SkillsSection />

      <GallerySection />
    </CurtainFooterShell>
  );
}
