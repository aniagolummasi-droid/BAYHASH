export default function Preloader() {
  return (
    <div className="app-preloader" role="status" aria-label="Loading BAYHASH">
      <div className="preloader-mark">◈</div>
      <div className="preloader-name">BAYHASH</div>
      <div className="preloader-track"><span /></div>
      <small>Preparing your workspace…</small>
    </div>
  );
}
