 import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getRoom, joinRoom, startRoom } from "../api/rooms";
import { getName, saveName } from "../api/session";

const POLL_MS = 2000;

export default function Lobby() {
  const { code } = useParams();
  const navigate = useNavigate();

  const [myName, setMyName] = useState(() => getName(code));
  const [joinName, setJoinName] = useState("");
  const [room, setRoom] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const inviteLink = `${window.location.origin}/room/${code}`;
  const waText = `Chalo CodeDuel khelte hain! 1v1 MCQ battle, skills prove karo. Join karo: ${inviteLink}`;
  const waLink = `https://wa.me/?text=${encodeURIComponent(waText)}`;

  useEffect(() => {
    let cancelled = false;
    async function poll() {
      try {
        const data = await getRoom(code);
        if (cancelled) return;
        setRoom(data);
        if (data.status === "IN_PROGRESS") navigate(`/room/${code}/play`);
        if (data.status === "FINISHED") navigate(`/room/${code}/result`);
      } catch (e) {
        if (!cancelled) setError(e.message);
      }
    }
    poll();
    const id = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [code, navigate]);

  async function handleJoin() {
    if (!joinName.trim()) {
      setError("Pehle apna naam likho");
      return;
    }
    setBusy(true);
    setError("");
    const name = joinName.trim();
    try {
      const data = await getRoom(code);

      // Naam pehle se room mein hai (jaise doosre tab se join ho chuka hai)
      if (data.players.some((p) => p.name === name)) {
        saveName(code, name);
        setMyName(name);
        return;
      }

      // Room full hai
      if (data.players.length >= data.maxPlayers) {
        setError("Ye room full hai. Host se naya room banwao.");
        return;
      }

      await joinRoom(code, name);
      saveName(code, name);
      setMyName(name);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleStart() {
    setBusy(true);
    setError("");
    try {
      await startRoom(code);
      navigate(`/room/${code}/play`);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    await navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const players = room?.players ?? [];
  const maxPlayers = room?.maxPlayers ?? 2;
  const isJoined = players.some((p) => p.name === myName);
  const isHost = !!myName && players[0]?.name === myName;
  const canStart = isHost && players.length >= 2 && room?.status === "WAITING";

  if (!myName) {
    return (
      <div className="page">
        <div className="card">
          <h1 className="title">Room join karo</h1>
          <p className="subtitle">Code: {code}</p>
          <input
            className="input"
            value={joinName}
            onChange={(e) => setJoinName(e.target.value)}
            placeholder="Tumhara naam"
            maxLength={20}
          />
          <button className="btn" onClick={handleJoin} disabled={busy}>
            {busy ? "Join ho raha hai..." : "Join karo"}
          </button>
          {error && <p className="error">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="card">
        <h1 className="title">Lobby</h1>
        <p className="subtitle">
          {players.length < maxPlayers ? "Doosre player ka wait karo" : "Sab ready hain"}
        </p>

        <div className="code-box">{code}</div>

        <div className="status">
          <span className="dot" />
          <span>{room ? `Status: ${room.status}` : "Room load ho raha hai..."}</span>
        </div>

        <ul className="slots">
          {Array.from({ length: maxPlayers }).map((_, i) =>
            players[i] ? (
              <li key={i} className="slot">
                {players[i].name}
                {i === 0 && " (host)"}
                {players[i].name === myName && " (tum)"}
              </li>
            ) : (
              <li key={i} className="slot empty">Khali slot...</li>
            )
          )}
        </ul>

        {isJoined && (
          <>
            <div className="invite-row">
              <input className="input" value={inviteLink} readOnly />
              <button className="btn btn-ghost" onClick={copyLink}>
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <a className="btn btn-wa" href={waLink} target="_blank" rel="noreferrer">
              WhatsApp par bhejo
            </a>
          </>
        )}

        {isHost && (
          <button className="btn" onClick={handleStart} disabled={!canStart || busy}>
            {busy ? "Shuru ho raha hai..." : "Start match"}
          </button>
        )}

        {error && <p className="error">{error}</p>}
      </div>
    </div>
  );
}