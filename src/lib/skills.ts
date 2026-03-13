/**
 * Skill parser — reads SKILL.md files and extracts prompt templates,
 * artist styles, and genre templates for image generation.
 */

export interface SkillArtist {
  id: string;
  name: string;
  description: string;
  promptModifier: string;
  bestFor: string;
}

export interface SkillInfo {
  id: string;
  name: string;
  description: string;
  dirPath: string;       // absolute path to skill directory
  skillContent: string;  // raw SKILL.md content
  artists: SkillArtist[];
  promptStructure: string;  // core prompt template from SKILL.md
  examplePrompts: string[]; // extracted example prompts
}

/** Parse front-matter from SKILL.md */
export function parseFrontMatter(content: string): { name: string; description: string } {
  const match = content.match(/^---\s*\n([\s\S]*?)\n---/);
  if (!match) return { name: '', description: '' };
  const fm = match[1];
  const name = fm.match(/name:\s*(.+)/)?.[1]?.trim() || '';
  const description = fm.match(/description:\s*(.+)/)?.[1]?.trim() || '';
  return { name, description };
}

/** Extract code blocks (prompt examples) from markdown */
export function extractCodeBlocks(content: string): string[] {
  const blocks: string[] = [];
  const regex = /```(?:\w*)\n([\s\S]*?)```/g;
  let m;
  while ((m = regex.exec(content)) !== null) {
    const block = m[1].trim();
    // Only keep blocks that look like prompts (contain style keywords)
    if (
      block.includes('style') ||
      block.includes('poster') ||
      block.includes('print') ||
      block.includes('composition') ||
      block.includes('color')
    ) {
      blocks.push(block);
    }
  }
  return blocks;
}

/** Extract artist styles from artist-styles.md reference */
export function parseArtistStyles(content: string): SkillArtist[] {
  const artists: SkillArtist[] = [];
  // Split by ## headings (artist sections)
  const sections = content.split(/\n## \d+\.\s+/);

  for (const section of sections) {
    if (!section.trim()) continue;
    // Get artist name from first line
    const nameMatch = section.match(/^(.+?)(?:\s*\([\d-]+\))?$/m);
    if (!nameMatch) continue;
    const fullName = nameMatch[1].trim();
    if (fullName.startsWith('#') || fullName.startsWith('Quick') || fullName.startsWith('---')) continue;

    // Get description (### subtitle)
    const descMatch = section.match(/###\s*"(.+?)"/);
    const description = descMatch ? descMatch[1] : '';

    // Get prompt modifier from code block
    const promptMatch = section.match(/```\n([\s\S]*?)```/);
    const promptModifier = promptMatch ? promptMatch[1].trim() : '';
    if (!promptModifier) continue;

    // Get best for
    const bestForMatch = section.match(/\*\*Best For:\*\*\s*(.+)/);
    const bestFor = bestForMatch ? bestForMatch[1].trim() : '';

    const id = fullName
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fff\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      || `artist-${artists.length}`;

    artists.push({ id, name: fullName, description, promptModifier, bestFor });
  }
  return artists;
}

/** Extract the core prompt structure from SKILL.md */
export function extractPromptStructure(content: string): string {
  // Look for the "Prompt Structure" section
  const structMatch = content.match(/## Prompt Structure[\s\S]*?```\n([\s\S]*?)```/);
  if (structMatch) return structMatch[1].trim();

  // Fallback: look for "Core" section
  const coreMatch = content.match(/## Core[\s\S]*?```\n([\s\S]*?)```/);
  if (coreMatch) return coreMatch[1].trim();

  return '';
}
