 import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Lobby from "./pages/Lobby";
import Play from "./pages/Play";
import Result from "./pages/Result";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/room/:code" element={<Lobby />} />
      <Route path="/room/:code/play" element={<Play />} />
      <Route path="/room/:code/result" element={<Result />} />
    </Routes>
  );
}