import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [levels, setLevels] = useState({
    volume: 100,
    bass: 100,
  });

  useEffect(() => {
    chrome.storage.local.get(["audioLevels"], (result) => {
      if (result.audioLevels) {
        const { volume, bass } = result.audioLevels;
        setLevels({ volume, bass });
      }
    });
  }, []);

  const sendLevelsToTab = (data) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab?.url || tab.url.startsWith("chrome://")) return;
      chrome.tabs.sendMessage(tab.id, { type: "SET_AUDIO_LEVELS", data });
    });
  };

  const updateLevels = (key, value) => {
    const newLevels = { ...levels, [key]: parseInt(value) };
    setLevels(newLevels);
    chrome.storage.local.set({ audioLevels: newLevels });
    sendLevelsToTab(newLevels);
  };

  const reset = () => {
    const defaults = { volume: 100, bass: 100 };
    setLevels(defaults);
    chrome.storage.local.set({ audioLevels: defaults });
    sendLevelsToTab(defaults);
  };

  return (
    <div className="card">
      <header>
        <h3>Audio Pro</h3>
        <p className="subtitle">Extreme Booster</p>
      </header>

      <div className="slider-box">
        <div className="label-row">
          <label>Volume</label>
          <span className="value" style={{ color: "#00d1b2" }}>
            {levels.volume}%
          </span>
        </div>
        <input
          type="range"
          min="100"
          max="600"
          value={levels.volume}
          style={{ accentColor: "#00d1b2" }}
          onChange={(e) => updateLevels("volume", e.target.value)}
        />
        {levels.volume > 300 && (
          <p className="warning-text">⚠️ High volume may distort audio or damage ears!</p>
        )}
      </div>

      <div className="slider-box">
        <div className="label-row">
          <label>Bass Boost</label>
          <span className="value" style={{ color: "#00d1b2" }}>
            {levels.bass}%
          </span>
        </div>
        <input
          type="range"
          min="100"
          max="300"
          value={levels.bass}
          style={{ accentColor: "#00d1b2" }}
          onChange={(e) => updateLevels("bass", e.target.value)}
        />
      </div>

      <button onClick={reset} className="reset-btn">
        Reset to Default
      </button>
    </div>
  );
}

export default App;
