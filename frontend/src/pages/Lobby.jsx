 import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getRoom, joinRoom, startRoom } from "../api/rooms";
import { getName, getProfile, saveName } from "../api/session";

const POLL_MS = 2000;

export default function Lobby() {
  const { code } = useParams();
  const navigate = useNavigate();
  const profile = getProfile();

  const [myName, setMyName] = useState(() => getName(code) || profile);
  const [room, setRoom] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const inviteLink = `${window.location.origin}/room/${code}`;
  const waText = `Chalo CodeDuel khelte hain! 1v1 MCQ battle, skills prove karo. Join karo: ${inviteLink}`;
  const waLink = `https://wa.me/?text=${encodeURIComponent(waText)}`;

  // Room status polling (both players)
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

  // Joining uses the logged-in name from the token; the server rejects duplicates
  async function handleJoin() {
    setBusy(true);
    setError("");
    try {
      await joinRoom(code);
      saveName(code, profile);
      setMyName(profile);
    } catch (e) {
      // Already in the room (for example, joined from this tab before): just continue
      if (e.status === 409 && room?.players?.some((p) => p.name === profile)) {
        saveName(code, profile);
        setMyName(profile);
      } else {
        setError(e.message);
      }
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

  // Not in the room yet: show a join button (name comes from the login)
  if (!isJoined && room && room.status === "WAITING" && players.length < maxPlayers) {
    return (
      <div className="page">
        <div className="card">
          <h1 className="title">Join room</h1>
          <p className="subtitle">Code: {code}</p>
          <p className="subtitle">You will join as <b>{profile}</b></p>
          <button className="btn" onClick={handleJoin} disabled={busy}>
            {busy ? "Joining..." : "Join room"}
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
          {players.length < maxPlayers ? "Waiting for the other player" : "Everyone is ready"}
        </p>

        <div className="code-box">{code}</div>

        <div className="status">
          <span className="dot" />
          <span>{room ? `Status: ${room.status}` : "Loading room..."}</span>
        </div>

        <ul className="slots">
          {Array.from({ length: maxPlayers }).map((_, i) =>
            players[i] ? (
              <li key={i} className="slot">
                {players[i].name}
                {i === 0 && " (host)"}
                {players[i].name === myName && " (you)"}
              </li>
            ) : (
              <li key={i} className="slot empty">Empty slot...</li>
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
              Share on WhatsApp
            </a>
          </>
        )}

        {isHost && (
          <button className="btn" onClick={handleStart} disabled={!canStart || busy}>
            {busy ? "Starting..." : "Start match"}
          </button>
        )}

        {error && <p className="error">{error}</p>}
      </div>
    </div>
  );
}