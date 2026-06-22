import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaPersonRunning } from "react-icons/fa6";
import { MdDirectionsRun, MdLocalHotel } from "react-icons/md";
import { GiCheckeredFlag } from "react-icons/gi";
import { LuFlag, LuShuffle, LuPlay, LuTrash2, LuMoon } from "react-icons/lu";
import type { TrainingPlan } from "./trainingPlan";
import { loadPlan } from "./trainingPlan";
import InfoButton from "../shared/InfoButton";
import TrainingSetup from "./TrainingSetup";
import type { Estado } from "./trainingProgress";
import {
  obtenerEstado,
  cancelar,
  estadoDelDia,
  diaSugerido,
  totalCompletados,
  fechaDeDia,
  formatearFecha,
  FIN_LIBRE,
} from "./trainingProgress";

export default function TrainingHome() {
  const navigate = useNavigate();
  const location = useLocation();
  const serieReiniciada = Boolean(
    (location.state as { serieReiniciada?: boolean } | null)?.serieReiniciada
  );

  const [estado, setEstado] = useState<Estado | null>(() => obtenerEstado());
  const [plan, setPlan] = useState<TrainingPlan | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPlan()
      .then(setPlan)
      .catch((err: Error) => setError(err.message));
  }, []);

  if (!estado) {
    return <TrainingSetup onListo={() => setEstado(obtenerEstado())} />;
  }

  if (error) return <p>{error}</p>;
  if (!plan) {
    return (
      <div className="card-container">
        <div className="verse-card">
          <p>Cargando…</p>
        </div>
      </div>
    );
  }

  const sugerido = diaSugerido(estado);
  const hechos = totalCompletados(estado);
  const esObjetivo = estado.modo === "objetivo";

  const cancelarPrograma = () => {
    const ok = window.confirm(
      "¿Cancelar el programa? Se borrará tu avance y volverás a la configuración."
    );
    if (ok) {
      cancelar();
      setEstado(null);
    }
  };

  return (
    <div className="card-container">
      <div className="detail-card is-dynamic">
        <div className="card-header">
          <div className="rt-home-header">
            <FaPersonRunning size={26} className="rt-home-icon" />
            <h1>Ruta 98</h1>
          </div>
          <div className="rt-mode-badge">
            {esObjetivo ? <LuFlag size={14} /> : <LuShuffle size={14} />}
            {esObjetivo ? "Con fecha objetivo" : "Libre"}
          </div>
          {estado.modo === "objetivo" && (
            <p className="rt-target-line">
              Carrera: {formatearFecha(fechaDeDia(98, estado.fechaObjetivo))}
            </p>
          )}
        </div>

        <div className="card-body">
          {serieReiniciada && (
            <p className="rt-serie-completada">
              ¡Completaste el plan! La serie se reinició desde el día 1.
            </p>
          )}

          <div className="rt-day-grid">
            {plan.days
              .filter((d) => esObjetivo || d.type !== "race")
              .map((d) => {
              const status = estadoDelDia(estado, d.day);
              const cls = ["rt-day-chip"];
              if (status === "completado") cls.push("is-completed");
              else if (status === "perdido") cls.push("is-perdido");
              else if (status === "hoy") cls.push("is-hoy");
              else if (d.type === "race") cls.push("is-race");
              else if (d.type === "rest" || d.type === "recovery")
                cls.push("is-rest");
              return (
                <button
                  key={d.day}
                  type="button"
                  className={cls.join(" ")}
                  onClick={() => navigate(`/dia/${d.day}`)}
                  title={`Día ${d.day}`}
                  aria-label={`Día ${d.day}`}
                >
                  {status === "perdido" ? (
                    <MdLocalHotel size={18} />
                  ) : d.type === "race" ? (
                    <GiCheckeredFlag size={17} />
                  ) : d.type === "rest" || d.type === "recovery" ? (
                    <LuMoon size={15} />
                  ) : (
                    <MdDirectionsRun size={18} />
                  )}
                </button>
              );
            })}
          </div>

          <p className="rt-progress-label">
            {esObjetivo
              ? `${hechos} de ${plan.totalDays} días completados`
              : hechos === 0
                ? "Ningún día completado aún"
                : `${hechos} de ${FIN_LIBRE} días completados`}
          </p>

          <div className="rt-legend">
            <span>
              <i style={{ background: "var(--success)" }} /> Completado
            </span>
            <span>
              <i style={{ background: "var(--accent)" }} /> Hoy
            </span>
            {esObjetivo && (
              <span>
                <i style={{ background: "#777777" }} /> Perdido
              </span>
            )}
            <span>
              <i style={{ background: "#8099b4" }} /> Descanso
            </span>
          </div>
        </div>

        <div className="card-footer rt-home-footer">
          <button
            type="button"
            className="primary-button rt-full-button"
            onClick={() => navigate(`/dia/${sugerido}`)}
          >
            <LuPlay size={18} />
            <span>
              {esObjetivo ? "Ir al día de hoy" : "Continuar"} (Día {sugerido})
            </span>
          </button>
          <div className="card-actions">
            <button
              type="button"
              className="danger-text-button"
              onClick={cancelarPrograma}
            >
              <LuTrash2
                size={13}
                style={{ verticalAlign: "-2px", marginRight: "0.2rem" }}
              />
              Cancelar programa
            </button>
          </div>
        </div>

        <InfoButton
          url="https://github.com/juan-pablo-lopez/ruta-98"
          title="Ruta 98 — plan de entrenamiento de 98 días"
        />
      </div>
    </div>
  );
}
