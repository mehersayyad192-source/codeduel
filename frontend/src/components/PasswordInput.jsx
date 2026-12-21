import { useState } from "react";

// Password field with a show/hide toggle. Accepts the same props as a normal input.
export default function PasswordInput({ id, value, onChange, onKeyDown, placeholder, autoComplete, maxLength }) {
  const [show, setShow] = useState(false);

  return (
    <div className="pw-wrap">
      <input
        id={id}
        type={show ? "text" : "password"}
        className="login-input pw-input"
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        autoComplete={autoComplete}
        maxLength={maxLength}
      />
      <button
        type="button"
        className="pw-toggle"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
        title={show ? "Hide password" : "Show password"}
      >
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}