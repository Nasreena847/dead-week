import '../styles/bellTollFooter.css';

export interface BellTollFooterProps {
  onToast(message: string): void;
}

/** Footer notice with two demo actions. Both are mocks: they only toast. */
export function BellTollFooter({ onToast }: BellTollFooterProps) {
  return (
    <footer className="bell-toll" aria-label="Bell Toll Dispatch">
      <p className="bell-toll__text">
        <svg
          className="bell-toll__icon"
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        <span>Bell Toll Dispatch: SMS Alerts active 1 hour prior to each exam gate opening.</span>
      </p>
      <div className="bell-toll__actions">
        {/* Mock: no network or file APIs, just a demo toast. */}
        <button
          type="button"
          className="bell-toll__btn"
          onClick={() => onToast('Demo only: calendar sync is not connected.')}
        >
          Sync with Google Crypt Calendar
        </button>
        {/* Mock: no PDF is generated. */}
        <button
          type="button"
          className="bell-toll__btn"
          onClick={() => onToast('Demo only: PDF export is not available.')}
        >
          Export Witching Syllabus (PDF)
        </button>
      </div>
    </footer>
  );
}
