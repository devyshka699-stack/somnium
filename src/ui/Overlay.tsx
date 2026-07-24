import { useDream } from "../state/DreamContext";
import "./Overlay.css";

export function Overlay() {
  const { phase, setPhase, audioEnabled, toggleAudio, reducedMotion } = useDream();
  const deep = phase === "dream";
  const entering = phase === "entering";

  const enterDream = () => {
    if (phase !== "awake") return;
    setPhase("entering");
    window.setTimeout(
      () => setPhase("dream"),
      reducedMotion ? 200 : 2200,
    );
  };

  const returnSurface = () => {
    if (phase !== "dream") return;
    setPhase("awake");
  };

  return (
    <div
      className={[
        "overlay",
        deep ? "overlay--dream" : "",
        entering ? "overlay--entering" : "",
        reducedMotion ? "overlay--reduced" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="overlay__vignette" aria-hidden />
      <div className="overlay__grain" aria-hidden />

      <header className="overlay__top">
        <button
          type="button"
          className={`audio-toggle ${audioEnabled ? "is-on" : ""}`}
          onClick={toggleAudio}
          aria-pressed={audioEnabled}
          aria-label={audioEnabled ? "Выключить звук" : "Включить звук"}
        >
          <span className="audio-toggle__waves" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          <span>{audioEnabled ? "Звук" : "Тишина"}</span>
        </button>
      </header>

      <div className="overlay__hero">
        <h1 className="brand">SOMNIUM</h1>
        <p className="tagline">
          {deep
            ? "Глубже — туда, где звёзды дышат медленнее"
            : "Ночной пейзаж, в который можно войти"}
        </p>

        {phase === "awake" && (
          <button type="button" className="cta" onClick={enterDream}>
            Войти в сон
          </button>
        )}

        {entering && (
          <p className="entering-label" aria-live="polite">
            Погружение…
          </p>
        )}

        {deep && (
          <button type="button" className="cta cta--ghost" onClick={returnSurface}>
            Вернуться к поверхности
          </button>
        )}
      </div>

      <footer className="overlay__foot">
        <span>двигай курсором · касайся экрана</span>
      </footer>
    </div>
  );
}
