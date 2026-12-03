import '../styles/coven.css';

export interface CovenPanelProps {
  /** Called when "Send Ghost Whisper" is activated (the app shows a Toast). */
  onWhisper(): void;
}

interface Familiar {
  name: string;
  activity: string;
  status: string;
}

// Demo data, not derived from real study sessions.
const COVEN_DEMO_DATA: readonly Familiar[] = [
  { name: 'Banshee Betty', activity: 'Organic Chem Flashcards', status: '18:24 left' },
  { name: 'Poltergeist Pete', activity: 'CS 108 Debugging', status: '07:50 left' },
  { name: 'Spooky Sally', activity: 'Chanting Math Formulas', status: 'Resting' },
];

export function CovenPanel({ onWhisper }: CovenPanelProps) {
  return (
    <section id="coven" className="coven" aria-labelledby="coven-title">
      <h2 id="coven-title" className="coven__title">Coven Live Ghosts</h2>
      <p className="coven__subtitle">3 familiars studying alongside you</p>

      <ul className="coven__list">
        {COVEN_DEMO_DATA.map((f) => (
          <li key={f.name} className="coven__row">
            <span className="coven__avatar" aria-hidden="true">{f.name.charAt(0)}</span>
            <span className="coven__info">
              <span className="coven__name">{f.name}</span>
              <span className="coven__activity">{f.activity}</span>
            </span>
            <span className="coven__status">{f.status}</span>
          </li>
        ))}
      </ul>

      <button type="button" className="coven__whisper" onClick={onWhisper}>
        Send Ghost Whisper
      </button>
    </section>
  );
}
