import { playDeathKnell } from '../utils/bellSound'
import '../styles/pageHeader.css'

export interface PageHeaderProps {
  subjectCount: number
  onTollKnell(): void
  onNewTombstone(): void
}

/** Tombstones page header: eyebrow, title, subtitle and two actions. */
export function PageHeader({ subjectCount, onTollKnell, onNewTombstone }: PageHeaderProps) {
  // playDeathKnell never throws; the callback (Toast) always runs afterwards.
  function handleToll() {
    playDeathKnell()
    onTollKnell()
  }

  return (
    <header className="page-header">
      <div className="page-header__text">
        <p className="page-header__eyebrow">CATACOMB SANCTUM // DEAD WEEK EPOCH</p>
        <h1 id="tombstones-page-title" className="page-header__title" tabIndex={-1}>
          Graveyard of Finals
        </h1>
        <p className="page-header__subtitle">
          {subjectCount} cursed examinations entombed for this Dead Week. Quell the impending doom
          threshold before the midnight bells toll.
        </p>
      </div>
      <div className="page-header__actions">
        <button type="button" className="page-header__btn page-header__btn--ghost" onClick={handleToll}>
          Toll Death Knell
        </button>
        <button
          type="button"
          className="page-header__btn page-header__btn--primary"
          onClick={onNewTombstone}
        >
          + Carve New Tombstone
        </button>
      </div>
    </header>
  )
}

export default PageHeader
