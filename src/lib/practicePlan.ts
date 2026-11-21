import type { SkillProgress } from './progressState';
import type { ExerciseSpec } from './types';

export type PracticeMode = 'due' | 'weak' | 'new' | 'maintenance' | 'mixed';

export interface PracticeModeInfo {
  id: PracticeMode;
  label: string;
  description: string;
}

export const PRACTICE_MODES: PracticeModeInfo[] = [
  { id: 'due', label: 'Due review', description: 'Only skills whose review date has arrived.' },
  { id: 'weak', label: 'Weakest skills', description: 'Low-strength skills that are not due yet.' },
  { id: 'new', label: 'New material', description: 'Skills from the most recently completed lesson.' },
  { id: 'maintenance', label: 'Maintenance', description: 'One question per previously mastered skill.' },
  { id: 'mixed', label: 'Mixed test', description: 'Interleaved review with no immediate topic repetition.' },
];

export const PRACTICE_SESSION_SIZES = [5, 10, 15, 20, 30];
export const MAX_QUESTIONS_PER_SKILL = 4;

export interface PracticePlanInput {
  mode: PracticeMode;
  limit: number;
  dueSkills: SkillProgress[];
  skills: SkillProgress[];
  newSkillIds: string[];
  blueprints: Record<string, ExerciseSpec>;
  starterSpecs: ExerciseSpec[];
}

export interface PracticePlan {
  mode: PracticeMode;
  specs: ExerciseSpec[];
  totalQuestions: number;
  skillIds: string[];
  source: 'mode' | 'starter' | 'empty';
}

function validSkills(skills: SkillProgress[], blueprints: Record<string, ExerciseSpec>): SkillProgress[] {
  return skills.filter((skill) => Boolean(blueprints[skill.id]));
}

function specFor(
  skillId: string,
  count: number,
  blueprints: Record<string, ExerciseSpec>,
): ExerciseSpec {
  return { ...blueprints[skillId], count, skills: [skillId] };
}

function distributeQuestions(
  skillIds: string[],
  limit: number,
  blueprints: Record<string, ExerciseSpec>,
): ExerciseSpec[] {
  if (!skillIds.length) return [];
  const base = Math.floor(limit / skillIds.length);
  const extra = limit % skillIds.length;
  return skillIds.map((skillId, index) => {
    const count = Math.min(
      MAX_QUESTIONS_PER_SKILL,
      base + (index < extra ? 1 : 0),
    );
    return specFor(skillId, Math.max(1, count), blueprints);
  });
}

function interleavedQuestions(
  skillIds: string[],
  limit: number,
  blueprints: Record<string, ExerciseSpec>,
): ExerciseSpec[] {
  if (!skillIds.length) return [];
  if (skillIds.length === 1) {
    return [specFor(skillIds[0], Math.min(limit, MAX_QUESTIONS_PER_SKILL), blueprints)];
  }
  const specs: ExerciseSpec[] = [];
  for (let index = 0; index < limit; index += 1) {
    specs.push(specFor(skillIds[index % skillIds.length], 1, blueprints));
  }
  return specs;
}

export function planPractice(input: PracticePlanInput): PracticePlan {
  const { mode, limit, dueSkills, skills, newSkillIds, blueprints, starterSpecs } = input;
  const learned = validSkills(skills, blueprints);

  if (!learned.length) {
    return {
      mode,
      specs: starterSpecs,
      totalQuestions: starterSpecs.reduce((sum, spec) => sum + spec.count, 0),
      skillIds: [],
      source: starterSpecs.length ? 'starter' : 'empty',
    };
  }

  const dueIds = new Set(dueSkills.map((skill) => skill.id));
  const due = validSkills(dueSkills, blueprints);
  const weak = learned
    .filter((skill) => !dueIds.has(skill.id))
    .sort((a, b) => a.strength - b.strength);
  const newMaterial = newSkillIds
    .map((id) => learned.find((skill) => skill.id === id))
    .filter((skill): skill is SkillProgress => Boolean(skill));
  const mastered = learned
    .filter((skill) => skill.strength >= 0.75 && skill.reviews >= 2)
    .sort((a, b) => a.strength - b.strength);

  let selected: SkillProgress[] = [];
  let specs: ExerciseSpec[] = [];

  if (mode === 'maintenance') {
    selected = mastered.slice(0, limit);
    specs = selected.map((skill) => specFor(skill.id, 1, blueprints));
  } else if (mode === 'mixed') {
    const pool = [...due, ...weak, ...newMaterial, ...mastered];
    const unique = Array.from(new Map(pool.map((skill) => [skill.id, skill])).values()).slice(0, limit);
    selected = unique;
    specs = interleavedQuestions(unique.map((skill) => skill.id), limit, blueprints);
  } else {
    const candidates =
      mode === 'due'
        ? due
        : mode === 'new'
          ? newMaterial
          : weak;
    selected = candidates.slice(0, limit);
    specs = distributeQuestions(selected.map((skill) => skill.id), limit, blueprints);
  }

  return {
    mode,
    specs,
    totalQuestions: specs.reduce((sum, spec) => sum + spec.count, 0),
    skillIds: selected.map((skill) => skill.id),
    source: specs.length ? 'mode' : 'empty',
  };
}

export function estimatePracticeMinutes(questions: number): number {
  return Math.max(1, Math.round(questions * 0.35));
}


