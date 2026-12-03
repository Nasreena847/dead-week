import type { Ref } from 'react';
import '../styles/topbar.css';

interface TopBarProps {
  streak: number;
  /** Level chip text, e.g. from levelChipLabel(). */
  levelLabel: string;
  xpIntoLevel: number;
  xpForLevel: number;
  ambientSoundOn: boolean;
  onToggleSound: () => void;
  /** Burger; visible only below 1024px (CSS). */
  onOpenMenu: () => void;
  burgerRef?: Ref<HTMLButtonElement>;
  onNotifications?: () => void;
}

const fmt = (n: number) => n.toLocaleString('en-US');

// Sticky header: burger, streak and level chips, XP bar, then icon controls and avatar.
export function TopBar({
  streak,
  levelLabel,
  xpIntoLevel,
  xpForLevel,
  ambientSoundOn,
  onToggleSound,
  onOpenMenu,
  burgerRef,
  onNotifications,
}: TopBarProps) {
  const max = Math.max(1, xpForLevel);
  const now = Math.min(Math.max(0, xpIntoLevel), max);
  const pct = (now / max) * 100;
  const xpText = `${fmt(xpIntoLevel)} / ${fmt(xpForLevel)} XP`;

  return (
    <header className="grim-topbar">
      <button
        ref={burgerRef}
        type="button"
        className="grim-topbar__icon-btn grim-topbar__burger"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={onOpenMenu}
      >
        <span aria-hidden="true">☰</span>
      </button>

      <span className="grim-topbar__chip grim-topbar__streak">{streak} Day Curse Streak</span>
      <span className="grim-topbar__chip grim-topbar__level">{levelLabel}</span>

      <div className="grim-topbar__xp">
        <div
          className="grim-topbar__xp-track"
          role="progressbar"
          aria-label="Experience"
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={now}
          aria-valuetext={xpText}
        >
          <div className="grim-topbar__xp-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="grim-topbar__xp-text">{xpText}</span>
      </div>

      <div className="grim-topbar__actions">
        <button
          type="button"
          className="grim-topbar__icon-btn"
          aria-label="Notifications"
          onClick={onNotifications}
        >
          <span aria-hidden="true">🔔</span>
        </button>
        <button
          type="button"
          className="grim-topbar__icon-btn"
          aria-label="Ambient sound"
          aria-pressed={ambientSoundOn}
          onClick={onToggleSound}
        >
          <span aria-hidden="true">{ambientSoundOn ? '🔊' : '🔇'}</span>
        </button>
        <span className="grim-topbar__avatar" role="img" aria-label="Profile">☠</span>
      </div>
    </header>
  );
}
