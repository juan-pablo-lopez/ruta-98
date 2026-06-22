import { Routes, Route } from "react-router-dom";
import TrainingHome from "./training/TrainingHome";
import TrainingDay from "./training/TrainingDay";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<TrainingHome />} />
      <Route path="/dia/:dia" element={<TrainingDay />} />
      <Route path="*" element={<p>Página no encontrada</p>} />
    </Routes>
  );
}
