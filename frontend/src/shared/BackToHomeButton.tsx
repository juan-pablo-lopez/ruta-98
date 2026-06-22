import { useNavigate } from "react-router-dom";
import { LuHouse } from "react-icons/lu";

export default function BackToHomeButton() {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className="icon-button back-to-home"
      title="Volver al inicio"
      onClick={() => navigate("/")}
    >
      <LuHouse size={20} />
    </button>
  );
}
