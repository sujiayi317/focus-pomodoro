import { useEffect, useRef, useState } from "react";
import "./App.css";

function formatTime(s) {
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export default function App() {
  // modeType: which tool the user selected
  const [modeType, setModeType] = useState("pomodoro"); // "pomodoro" | "stopwatch" | "countdown"

  // Pomodoro-specific phase
  const [pomodoroPhase, setPomodoroPhase] = useState("work"); // "work" | "break"

  // shared / presets
  const [workMinutes, setWorkMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);

  // countdown preset (minutes)
  const [countdownMinutes, setCountdownMinutes] = useState(5);

  // running state and displayed seconds
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(workMinutes * 60);
  const intervalRef = useRef(null);

  // Sync displayed time when user switches between tools or edits presets.
  // IMPORTANT: do NOT include `running` in deps so pausing doesn't reset the timer.
  useEffect(() => {
    if (running) return;
    if (modeType === "pomodoro") {
      setTimeLeft((pomodoroPhase === "work" ? workMinutes : breakMinutes) * 60);
    } else if (modeType === "countdown") {
      setTimeLeft(countdownMinutes * 60);
    } else if (modeType === "stopwatch") {
      setTimeLeft(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modeType, pomodoroPhase, workMinutes, breakMinutes, countdownMinutes]);

  // Main ticking effect handles all three modes while `running === true`
  useEffect(() => {
    // clear existing interval always before (re)creating
    clearInterval(intervalRef.current);
    if (!running) return;

    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (modeType === "pomodoro") {
          if (t <= 1) {
            const next = pomodoroPhase === "work" ? "break" : "work";
            setPomodoroPhase(next);
            return (next === "work" ? workMinutes : breakMinutes) * 60;
          }
          return t - 1;
        }

        if (modeType === "countdown") {
          if (t <= 1) {
            // stop at 0
            setRunning(false);
            return 0;
          }
          return t - 1;
        }

        // stopwatch: count up
        if (modeType === "stopwatch") {
          return t + 1;
        }

        return t;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
    // include dependencies that affect ticking behaviour
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, modeType, pomodoroPhase, workMinutes, breakMinutes]);

  const startPause = () => setRunning((r) => !r);

  // reset behaviour depends on selected tool
  const reset = () => {
    setRunning(false);
    if (modeType === "pomodoro") {
      setPomodoroPhase("work");
      setWorkMinutes(25);
      setBreakMinutes(5);
      setTimeLeft(25 * 60);
    } else if (modeType === "countdown") {
      setCountdownMinutes(5);
      setTimeLeft(5 * 60);
    } else if (modeType === "stopwatch") {
      setTimeLeft(0);
    }
  };

  // skip only meaningful for pomodoro
  const skip = () => {
    if (modeType !== "pomodoro") return;
    const next = pomodoroPhase === "work" ? "break" : "work";
    setPomodoroPhase(next);
    setTimeLeft((next === "work" ? workMinutes : breakMinutes) * 60);
  };

  // small helper for switching tool: preserve sensible starting display
  const selectModeType = (m) => {
    setModeType(m);
    setRunning(false);
    // the sync effect above will set appropriate timeLeft when not running
  };

  return (
    <div className="app">
      <div className="panel">
        <h1 className="title">Focus • Timer</h1>

        {/* mode selector */}
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          <button
            className={"btn " + (modeType === "pomodoro" ? "primary" : "")}
            onClick={() => selectModeType("pomodoro")}
          >
            Pomodoro
          </button>
          <button
            className={"btn " + (modeType === "stopwatch" ? "primary" : "")}
            onClick={() => selectModeType("stopwatch")}
          >
            Stopwatch
          </button>
          <button
            className={"btn " + (modeType === "countdown" ? "primary" : "")}
            onClick={() => selectModeType("countdown")}
          >
            Countdown
          </button>
        </div>

        <div className="center-stage">
          <div className="planet-rotor">
            <div className="planet" aria-hidden="true">
              <div className="clouds" />
            </div>
          </div>

          <div className="timer-card">
            {/* mode label: show sub-state for pomodoro */}
            <div className="mode">
              {modeType === "pomodoro"
                ? pomodoroPhase === "work"
                  ? "Pomodoro — Work"
                  : "Pomodoro — Break"
                : modeType === "stopwatch"
                ? "Stopwatch"
                : "Countdown"}
            </div>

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

            {/* settings: show relevant inputs per mode */}
            <div className="durations" style={{ marginTop: 8 }}>
              {modeType === "pomodoro" && (
                <>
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
                </>
              )}

              {modeType === "countdown" && (
                <label>
                  Start
                  <input
                    type="number"
                    min="0"
                    max="999"
                    value={countdownMinutes}
                    onChange={(e) =>
                      setCountdownMinutes(Math.max(0, Number(e.target.value) || 0))
                    }
                  />
                  min
                </label>
              )}

              {modeType === "stopwatch" && (
                <div style={{ color: "var(--muted)", fontSize: 13 }}>
                  Stopwatch counts up from 00:00
                </div>
              )}
            </div>
          </div>
        </div>

        <footer className="footer">
          <small>Responsive • Dark UI • Planet animation • three modes</small>
        </footer>
      </div>
    </div>
  );
}