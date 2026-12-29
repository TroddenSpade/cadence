import { useI18n } from '../lib/i18n';
import { midiToName, noteLabelLines, type Letter, type NoteNaming } from '../lib/music';
import { GUITAR_FRETS, type GuitarTrainingString } from '../lib/noteTrainer';
import type { MarkState } from './Piano';

interface StringLaneProps {
  string: GuitarTrainingString;
  naming: NoteNaming;
  showLabels: boolean;
  marks?: Record<number, MarkState>;
  disabled?: boolean;
  onFret?: (midi: number, fret: number) => void;
}

function labelLines(midi: number, naming: NoteNaming): string[] {
  const name = midiToName(midi, false);
  const letter = name[0] as Letter;
  const accidental = name.includes('♯') ? 1 : name.includes('♭') ? -1 : 0;
  return noteLabelLines(letter, accidental, naming, Math.floor(midi / 12) - 1);
}

export default function StringLane({
  string,
  naming,
  showLabels,
  marks = {},
  disabled = false,
  onFret,
}: StringLaneProps) {
  const { t } = useI18n();
  return (
    <div className="string-lane-scroll">
      <div
        className="string-lane"
        role="group"
        aria-label={t('{string} string notes, open string to fret 12', { string: string.label })}
      >
        {Array.from({ length: GUITAR_FRETS + 1 }, (_, fret) => {
          const midi = string.midi + fret;
          const lines = labelLines(midi, naming);
          const mark = marks[fret];
          return (
            <button
              key={fret}
              type="button"
              className={`string-fret ${fret === 0 ? 'open' : ''} ${mark ? `mark-${mark}` : ''} ${
                fret === 12 ? 'octave' : ''
              }`}
              disabled={disabled}
              onClick={() => onFret?.(midi, fret)}
              aria-label={t('{string} string, fret {fret}, {note}', {
                string: string.label,
                fret,
                note: lines.join(' '),
              })}
            >
              <span className="string-fret-number">{fret === 0 ? t('Open') : fret}</span>
              <span className="string-fret-note">
                {showLabels ? (
                  <>
                    <strong>{lines[0]}</strong>
                    {lines[1] && <small>{lines[1]}</small>}
                  </>
                ) : (
                  <span className="string-fret-hidden" aria-hidden="true">
                    ·
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
