import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  LuArrowLeft,
  LuCheck,
  LuRotateCcw,
  LuMoon,
  LuHeartPulse,
  LuShuffle,
  LuFlag,
} from "react-icons/lu";
import type { IconType } from "react-icons";
import CopyLinkButton from "../shared/CopyLinkButton";
import QrCodeButton from "../shared/QrCodeButton";
import type { TrainingPlan, PlanDay, DayType } from "./trainingPlan";
import { loadPlan, etiquetaTipo } from "./trainingPlan";
import type { Estado, EstadoDia } from "./trainingProgress";
import {
  obtenerEstado,
  estadoDelDia,
  marcarLibre,
  alternarObjetivo,
  fechaDeDia,
  formatearFecha,
} from "./trainingProgress";

const ICONOS: Partial<Record<DayType, IconType>> = {
  rest: LuMoon,
  recovery: LuHeartPulse,
  free: LuShuffle,
  race: LuFlag,
};

const ETIQUETA_ESTADO: Record<EstadoDia, string> = {
  completado: "Completado",
  perdido: "Perdido",
  hoy: "Hoy",
  futuro: "Próximo",
};

function partirLinea(linea: string): {
  medida: string | null;
  detalle: string;
} {
  const idx = linea.indexOf(" = ");
  if (idx === -1) return { medida: null, detalle: linea };
  return { medida: linea.slice(0, idx), detalle: linea.slice(idx + 3) };
}

function Actividades({ dia }: { dia: PlanDay }) {
  if (dia.type !== "workout") {
    const Icono = ICONOS[dia.type];
    return (
      <div className="rt-big-label">
        {Icono && <Icono size={32} className="rt-big-icon" />}
        <div>
          {dia.lines.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <ul className="rt-lines">
      {dia.lines.map((linea, i) => {
        const { medida, detalle } = partirLinea(linea);
        return (
          <li key={i} className="rt-line">
            {medida ? (
              <span>
                <span className="rt-line-medida">{medida}</span>{" "}
                <span className="rt-line-detalle">{detalle}</span>
              </span>
            ) : (
              <span className="rt-line-detalle">{detalle}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function TrainingDay() {
  const { dia } = useParams();
  const navigate = useNavigate();
  const diaNum = Number(dia);

  const [plan, setPlan] = useState<TrainingPlan | null>(null);
  const [estado, setEstado] = useState<Estado | null>(() => obtenerEstado());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPlan()
      .then(setPlan)
      .catch((err: Error) => setError(err.message));
  }, []);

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

  const diaData = plan.days.find((d) => d.day === diaNum);
  if (!diaData) {
    return (
      <div className="card-container">
        <div className="verse-card">
          <h1>Día no encontrado</h1>
          <p>El día {dia} no existe (rango válido: 1–{plan.totalDays}).</p>
          <button
            type="button"
            className="ghost-button"
            onClick={() => navigate("/")}
          >
            <LuArrowLeft size={16} /> Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  const status = estado ? estadoDelDia(estado, diaNum) : null;
  const completado = status === "completado";

  const completar = () => {
    if (!estado) return;
    if (estado.modo === "libre") {
      const reiniciada = marcarLibre(diaNum);
      navigate("/", { state: { serieReiniciada: reiniciada } });
    } else {
      alternarObjetivo(diaNum);
      if (!completado) {
        navigate("/");
      } else {
        setEstado(obtenerEstado());
      }
    }
  };

  return (
    <div className="card-container">
      <div className="detail-card is-dynamic">
        <div className="card-header">
          <h1>Día {diaData.day}</h1>
          <h2>{etiquetaTipo(diaData.type)}</h2>
          <div className="rt-day-meta">
            {estado?.modo === "objetivo" && (
              <span className="rt-date-label">
                {formatearFecha(fechaDeDia(diaNum, estado.fechaObjetivo))}
              </span>
            )}
            {status && (
              <span className={`rt-status-pill is-${status}`}>
                {ETIQUETA_ESTADO[status]}
              </span>
            )}
          </div>
        </div>

        <div className="card-body">
          <Actividades dia={diaData} />
        </div>

        <div className="card-footer">
          {estado ? (
            estado.modo === "objetivo" && completado ? (
              <button
                type="button"
                className="ghost-button rt-full-button"
                onClick={completar}
              >
                <LuRotateCcw size={16} /> Desmarcar día
              </button>
            ) : (
              <button
                type="button"
                className="primary-button rt-full-button"
                onClick={completar}
              >
                <LuCheck size={18} /> Completar día
              </button>
            )
          ) : (
            <button
              type="button"
              className="ghost-button rt-full-button"
              onClick={() => navigate("/")}
            >
              Configurar mi programa
            </button>
          )}

          <div className="card-actions">
            <button
              type="button"
              className="icon-button back-to-home"
              onClick={() => navigate("/")}
              title="Volver al inicio"
            >
              <LuArrowLeft size={20} />
            </button>
            <CopyLinkButton />
            <QrCodeButton title={`Ruta 98 – Día ${diaData.day}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
