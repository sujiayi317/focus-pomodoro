import { useEffect, useRef, useState } from "react";
import "./App.css";

function formatTime(s) {
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export default function App() {
  const [workMinutes, setWorkMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [mode, setMode] = useState("work"); // "work" or "break"
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(workMinutes * 60);
  const intervalRef = useRef(null);

  // keep timeLeft synced when durations change and timer is not running
  useEffect(() => {
    if (!running) {
      setTimeLeft((mode === "work" ? workMinutes : breakMinutes) * 60);
    }
    // don't include `running` here — changing running from true->false (pause) should NOT reset the timer
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workMinutes, breakMinutes]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            // switch mode when reaching zero
            const nextMode = mode === "work" ? "break" : "work";
            setMode(nextMode);
            return (nextMode === "work" ? workMinutes : breakMinutes) * 60;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, mode, workMinutes, breakMinutes]);

  const startPause = () => setRunning((r) => !r);
  const reset = () => {
    setRunning(false);
    setMode("work");
    setWorkMinutes(25);
    setBreakMinutes(5);
    setTimeLeft(25 * 60);
  };
  const skip = () => {
    const nextMode = mode === "work" ? "break" : "work";
    setMode(nextMode);
    setTimeLeft((nextMode === "work" ? workMinutes : breakMinutes) * 60);
  };

  return (
    <div className="app">
      <div className="panel">
        <h1 className="title">Focus • Pomodoro</h1>

        <div className="center-stage">
          <div className="planet-rotor">
            <div className="planet" aria-hidden="true">
              <div className="clouds" />
            </div>
          </div>

          <div className="timer-card">
            <div className="mode">{mode === "work" ? "Work" : "Break"}</div>
            <div className="time" aria-live="polite">
              {formatTime(timeLeft)}
            </div>

            <div className="controls">
              <button className="btn primary" onClick={startPause}>
                {running ? "Pause" : "Start"}
              </button>
              <button className="btn" onClick={skip}>
                Skip
              </button>
              <button className="btn" onClick={reset}>
                Reset
              </button>
            </div>

            <div className="durations">
              <label>
                Work
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={workMinutes}
                  onChange={(e) =>
                    setWorkMinutes(Math.max(1, Number(e.target.value) || 1))
                  }
                />
                min
              </label>

              <label>
                Break
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={breakMinutes}
                  onChange={(e) =>
                    setBreakMinutes(Math.max(1, Number(e.target.value) || 1))
                  }
                />
                min
              </label>
            </div>
          </div>
        </div>

        <footer className="footer">
          <small>Responsive • Dark UI • Planet animation</small>
        </footer>
      </div>
    </div>
  );
}