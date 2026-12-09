 import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getRoom, joinRoom, startRoom } from "../api/rooms";
import { getName, getProfile, saveName } from "../api/session";
import { subscribeRoom } from "../api/socket";
import ErrorBox from "../components/ErrorBox";
import Spinner from "../components/Spinner";

const POLL_MS = 2000; // fallback if the socket is down

export default function Lobby() {
  const { code } = useParams();
  const navigate = useNavigate();
  const profile = getProfile();

  const [myName, setMyName] = useState(() => getName(code) || profile);
  const [room, setRoom] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const inviteLink = `${window.location.origin}/room/${code}`;
  const waText = `Chalo CodeDuel khelte hain! 1v1 MCQ battle, skills prove karo. Join karo: ${inviteLink}`;
  const waLink = `https://wa.me/?text=${encodeURIComponent(waText)}`;

  // Room state: fetched now, on every socket event, and by polling as a fallback
  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      try {
        const data = await getRoom(code);
        if (cancelled) return;
        setError("");
        setRoom(data);
        if (data.status === "IN_PROGRESS") navigate(`/room/${code}/play`);
        if (data.status === "FINISHED") navigate(`/room/${code}/result`);
      } catch (e) {
        if (!cancelled) setError(e.message);
      }
    }

    refresh();
    const id = setInterval(refresh, POLL_MS);

    // Real-time: update at once when someone joins or the match starts
    const stop = subscribeRoom(code, (ev) => {
      if (ev.type === "PLAYER_JOINED" || ev.type === "MATCH_STARTED") refresh();
    });

    return () => {
      cancelled = true;
      clearInterval(id);
      stop();
    };
  }, [code, navigate, reloadKey]);

  function retry() {
    setError("");
    setReloadKey((k) => k + 1);
  }

  // Joining uses the logged-in name from the token; the server rejects duplicates
  async function handleJoin() {
    setBusy(true);
    setError("");
    try {
      await joinRoom(code);
      saveName(code, profile);
      setMyName(profile);
    } catch (e) {
      // Already in the room: just continue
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
          {error && <ErrorBox message={error} onRetry={retry} />}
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

        <div className="code-box" aria-label={`Room code ${code}`}>{code}</div>

        <div className="status">
          <span className="dot" aria-hidden="true" />
          <span role="status">{room ? `Status: ${room.status}` : "Loading room..."}</span>
        </div>

        {!room && !error && <Spinner label="Loading room..." />}

        <ul className="slots" aria-label="Players in this room">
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
              <input className="input" value={inviteLink} readOnly aria-label="Invite link" />
              <button className="btn btn-ghost" onClick={copyLink} aria-label="Copy invite link">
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

        {error && <ErrorBox message={error} onRetry={retry} />}
      </div>
    </div>
  );
}