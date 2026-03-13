import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import {
  parseFrontMatter,
  parseArtistStyles,
  extractPromptStructure,
  extractCodeBlocks,
} from '@/lib/skills';

interface SkillSummary {
  id: string;
  name: string;
  description: string;
  dirPath: string;
  artistCount: number;
  hasExamples: boolean;
}

// GET: list all available skills
export async function GET() {
  try {
    const skills = scanSkills();
    return NextResponse.json({ success: true, skills });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message });
  }
}

// POST: load full skill detail by dirPath
export async function POST(req: Request) {
  try {
    const { dirPath } = await req.json();
    const skill = loadSkillDetail(dirPath);
    if (!skill) {
      return NextResponse.json({ success: false, error: 'Skill not found' });
    }
    return NextResponse.json({ success: true, skill });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message });
  }
}

function scanSkills(): SkillSummary[] {
  const results: SkillSummary[] = [];
  // Scan common skill directories
  const searchPaths = [
    path.join(process.cwd(), '..', '.kiro', 'skills'),
    path.join(process.cwd(), '..', '.kode', 'skills'),
    path.join(process.cwd(), '.kiro', 'skills'),
    path.join(process.cwd(), '.kode', 'skills'),
  ];

  for (const searchPath of searchPaths) {
    if (!fs.existsSync(searchPath)) continue;
    const dirs = fs.readdirSync(searchPath, { withFileTypes: true });
    for (const dir of dirs) {
      if (!dir.isDirectory()) continue;
      const skillDir = path.join(searchPath, dir.name);
      const skillMd = path.join(skillDir, 'SKILL.md');
      if (!fs.existsSync(skillMd)) continue;

      const content = fs.readFileSync(skillMd, 'utf-8');
      const { name, description } = parseFrontMatter(content);

      // Check for artist styles
      const artistFile = path.join(skillDir, 'references', 'artist-styles.md');
      let artistCount = 0;
      if (fs.existsSync(artistFile)) {
        const artistContent = fs.readFileSync(artistFile, 'utf-8');
        artistCount = parseArtistStyles(artistContent).length;
      }

      const examplesDir = path.join(skillDir, 'examples');
      const hasExamples = fs.existsSync(examplesDir);

      results.push({
        id: dir.name,
        name: name || dir.name,
        description: description.slice(0, 200),
        dirPath: skillDir,
        artistCount,
        hasExamples,
      });
    }
  }
  return results;
}

function loadSkillDetail(dirPath: string) {
  const skillMd = path.join(dirPath, 'SKILL.md');
  if (!fs.existsSync(skillMd)) return null;

  const content = fs.readFileSync(skillMd, 'utf-8');
  const { name, description } = parseFrontMatter(content);
  const promptStructure = extractPromptStructure(content);
  const examplePrompts = extractCodeBlocks(content);

  // Load artist styles if available
  const artistFile = path.join(dirPath, 'references', 'artist-styles.md');
  let artists: any[] = [];
  if (fs.existsSync(artistFile)) {
    const artistContent = fs.readFileSync(artistFile, 'utf-8');
    artists = parseArtistStyles(artistContent);
  }

  // Load example images
  const examplesDir = path.join(dirPath, 'examples');
  let exampleImages: string[] = [];
  if (fs.existsSync(examplesDir)) {
    exampleImages = fs.readdirSync(examplesDir)
      .filter((f) => /\.(png|jpg|jpeg|webp)$/i.test(f))
      .slice(0, 12);
  }

  return {
    id: path.basename(dirPath),
    name: name || path.basename(dirPath),
    description,
    dirPath,
    promptStructure,
    examplePrompts: examplePrompts.slice(0, 10),
    artists,
    exampleImages,
  };
}
