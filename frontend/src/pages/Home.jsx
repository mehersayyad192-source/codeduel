  import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createRoom } from "../api/rooms";

export default function Home() {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleCreate() {
    if (!name.trim()) {
      setError("Pehle apna naam likho");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const room = await createRoom(name.trim());
      navigate(`/room/${room.code}`, { state: { name: name.trim() } });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="card">
        <h1 className="title">CodeDuel</h1>
        <p className="subtitle">Skills prove karo, 1v1 MCQ battle mein.</p>

        <input
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tumhara naam"
          maxLength={20}
        />

        <button className="btn" onClick={handleCreate} disabled={loading}>
          {loading ? "Room ban raha hai..." : "Room banao"}
        </button>

        {error && <p className="error">{error}</p>}
      </div>
    </div>
  );
}