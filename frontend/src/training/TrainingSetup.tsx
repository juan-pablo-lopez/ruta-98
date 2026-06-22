import { useState } from "react";
import { LuShuffle, LuFlag, LuPlay } from "react-icons/lu";
import {
  iniciarLibre,
  iniciarObjetivo,
  fechaDeDia,
  formatearFecha,
} from "./trainingProgress";

type Props = { onListo: () => void };

export default function TrainingSetup({ onListo }: Props) {
  const [modo, setModo] = useState<"libre" | "objetivo" | null>(null);
  const [fecha, setFecha] = useState("");
  const [error, setError] = useState<string | null>(null);

  const hoyISO = new Date().toISOString().slice(0, 10);
  const inicioPlan =
    modo === "objetivo" && fecha
      ? formatearFecha(fechaDeDia(1, fecha))
      : null;

  const comenzar = () => {
    setError(null);
    if (modo === "libre") {
      iniciarLibre();
      onListo();
      return;
    }
    if (modo === "objetivo") {
      if (!fecha) {
        setError("Elige la fecha de la carrera.");
        return;
      }
      if (fecha <= hoyISO) {
        setError("La fecha de la carrera debe ser futura.");
        return;
      }
      iniciarObjetivo(fecha);
      onListo();
    }
  };

  return (
    <div className="card-container">
      <div className="verse-card">
        <div className="rt-home-header">
          <LuFlag size={26} className="rt-home-icon" />
          <h1>Ruta 98</h1>
        </div>
        <p className="rt-setup-intro">
          Un plan de 98 días para llegar a tu carrera. Elige cómo lo quieres
          seguir.
        </p>

        <div className="rt-options">
          <button
            type="button"
            className={`rt-option${modo === "objetivo" ? " is-selected" : ""}`}
            onClick={() => setModo("objetivo")}
          >
            <span className="rt-option-title">
              <LuFlag size={18} /> Con fecha objetivo
            </span>
            <p className="rt-option-desc">
              Fijas la fecha de la carrera y cada día cae en su fecha. Un día
              que pasa sin marcarse cuenta como entrenamiento perdido.
            </p>
          </button>

          <button
            type="button"
            className={`rt-option${modo === "libre" ? " is-selected" : ""}`}
            onClick={() => setModo("libre")}
          >
            <span className="rt-option-title">
              <LuShuffle size={18} /> Libre
            </span>
            <p className="rt-option-desc">
              Sin fechas ni carrera. Avanzas a tu ritmo del día 1 al 97 y la
              serie se reinicia al terminar.
            </p>
          </button>
        </div>

        {modo === "objetivo" && (
          <label className="rt-date-field">
            Fecha de la carrera
            <input
              type="date"
              value={fecha}
              min={hoyISO}
              onChange={(e) => setFecha(e.target.value)}
            />
            {inicioPlan && (
              <span className="rt-date-label">
                El plan comienza el {inicioPlan}.
              </span>
            )}
          </label>
        )}

        {error && <p className="rt-field-error">{error}</p>}

        <button
          type="button"
          className="primary-button rt-full-button"
          onClick={comenzar}
          disabled={!modo}
        >
          <LuPlay size={18} />
          <span>Comenzar</span>
        </button>
      </div>
    </div>
  );
}
