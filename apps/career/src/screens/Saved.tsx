export function Saved() {
  return (
    <main className="screen" id="main" tabIndex={-1}>
      <header className="top"><h1>Saved</h1></header>
      <section className="card empty">
        <div className="empty-emoji" aria-hidden="true">🔖</div>
        <h2>Nothing saved yet</h2>
        <p className="muted">Results you save stay on this phone only. No account needed.</p>
      </section>
    </main>
  );
}
