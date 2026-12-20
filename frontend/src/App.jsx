 import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Forgot from "./pages/Forgot";
import Dashboard from "./pages/Dashboard";
import Levels from "./pages/Levels";
import Home from "./pages/Home";
import Coding from "./pages/Coding";
import Lobby from "./pages/Lobby";
import Play from "./pages/Play";
import Result from "./pages/Result";
import Particles from "./components/Particles";
import Interactions from "./components/Interactions";
import MusicToggle from "./components/MusicToggle";
import { getProfile } from "./api/session";

function RequireLogin({ children }) {
  return getProfile() ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <>
      <Particles />
      <Interactions />
      <MusicToggle />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/forgot" element={<Forgot />} />
        <Route path="/dashboard" element={<RequireLogin><Dashboard /></RequireLogin>} />
        <Route path="/levels" element={<RequireLogin><Levels /></RequireLogin>} />
        <Route path="/create" element={<RequireLogin><Home /></RequireLogin>} />
        <Route path="/coding" element={<RequireLogin><Coding /></RequireLogin>} />
        <Route path="/coding/:id" element={<RequireLogin><Coding /></RequireLogin>} />
        <Route path="/room/:code" element={<Lobby />} />
        <Route path="/room/:code/play" element={<Play />} />
        <Route path="/room/:code/result" element={<Result />} />
      </Routes>
    </>
  );
}