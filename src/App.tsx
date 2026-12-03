import { Navigate, Route, Routes } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { ProblemPage } from "./pages/ProblemPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/problems/:slug" element={<ProblemPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
