import React, { useState } from "react";
import "./index.css";
import bgPaper from "./assets/bg-paper.jpg";
import candleDay from "./assets/candle-day.png";
import candleNight from "./assets/candle-night.png";
import scribbles from "./assets/scribbles.png";

const proofsList = [
  "EMF 5",
  "Spirit Box",
  "Ghost Writing",
  "Freezing Temps",
  "D.O.T.S",
  "Ghost Orb",
  "UV (empreintes)"
];

// Table simplifiée : fantômes + preuves
const ghosts = [
  { name: "Spirit", proofs: ["EMF 5", "Spirit Box", "Ghost Writing"] },
  { name: "Wraith", proofs: ["EMF 5", "Spirit Box", "D.O.T.S"] },
  { name: "Phantom", proofs: ["Spirit Box", "D.O.T.S", "UV (empreintes)"] },
  { name: "Poltergeist", proofs: ["Spirit Box", "Ghost Writing", "UV (empreintes)"] },
  { name: "Banshee", proofs: ["D.O.T.S", "Ghost Orb", "UV (empreintes)"] },
  { name: "Jinn", proofs: ["EMF 5", "Freezing Temps", "UV (empreintes)"] },
  { name: "Mare", proofs: ["Spirit Box", "Ghost Writing", "Ghost Orb"] },
  { name: "Revenant", proofs: ["Ghost Writing", "Ghost Orb", "Freezing Temps"] },
  { name: "Shade", proofs: ["EMF 5", "Ghost Writing", "Freezing Temps"] },
  { name: "Demon", proofs: ["Ghost Writing", "Freezing Temps", "UV (empreintes)"] },
  { name: "Yurei", proofs: ["Freezing Temps", "Ghost Orb", "D.O.T.S"] },
  { name: "Oni", proofs: ["EMF 5", "Freezing Temps", "D.O.T.S"] },
  { name: "Hantu", proofs: ["Freezing Temps", "Ghost Orb", "UV (empreintes)"] },
];

export default function PhasmoTrackerPrototype() {
  const [selectedProofs, setSelectedProofs] = useState([]);
  const [darkMode, setDarkMode] = useState(false);

  const toggleProof = (proof) => {
    setSelectedProofs((prev) =>
      prev.includes(proof)
        ? prev.filter((p) => p !== proof)
        : [...prev, proof]
    );
  };

  const resetAll = () => setSelectedProofs([]);

  const toggleTheme = () => setDarkMode((prev) => !prev);

  const filteredGhosts = ghosts.filter((ghost) =>
    selectedProofs.every((proof) => ghost.proofs.includes(proof))
  );

  return (
    <div className={`tracker-container ${darkMode ? "night" : "day"}`}>
      <img src={bgPaper} alt="background" className="bg-paper" />
      {darkMode && <img src={scribbles} alt="scribbles" className="scribbles" />}

      <div className="header">
        <h1>Phasmo Tracker</h1>
        <div className="candles">
          <img
            src={darkMode ? candleNight : candleDay}
            alt="candle"
            onClick={toggleTheme}
            className="candle"
          />
          <span className="hint">clic bougie → mode sombre</span>
        </div>
      </div>

      <div className="proofs">
        {proofsList.map((proof) => (
          <button
            key={proof}
            className={`proof-btn ${
              selectedProofs.includes(proof) ? "selected" : ""
            }`}
            onClick={() => toggleProof(proof)}
          >
            {proof}
          </button>
        ))}
        <button className="reset-btn" onClick={resetAll}>
          Réinitialiser
        </button>
      </div>

      <div className="ghosts">
        {ghosts.map((ghost) => {
          const compatible = selectedProofs.every((p) =>
            ghost.proofs.includes(p)
          );
          return (
            <div
              key={ghost.name}
              className={`ghost-card ${
                compatible ? "visible" : "hidden"
              }`}
            >
              {ghost.name}
            </div>
          );
        })}
      </div>
    </div>
  );
}
