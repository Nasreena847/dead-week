// Purely presentational page header — no props.
// h1 inherits --font-display (Creepster) from global.css heading rules.
export function AppHeader() {
  return (
    <header className="app-header">
      <h1>☠ Dead Week</h1>
      <p className="app-tagline">Don&apos;t let the deadline find you first.</p>
      {/* Subtle divider under the tagline */}
      <div className="app-divider" aria-hidden="true" />
    </header>
  );
}
