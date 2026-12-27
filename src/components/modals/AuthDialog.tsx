import { useState, type SubmitEvent } from "react";
import { useHabits } from "../../context/useHabits";
import { Button } from "../Button";
import { Input } from "../Input";
import { Modal } from "./Modal";

type AuthDialogProps = {
  onClose: () => void;
};

export function AuthDialog({ onClose }: AuthDialogProps) {
  const { user, login, signup, logout } = useHabits();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const err =
        mode === "login"
          ? await login(email, password)
          : await signup(email, username, password);
      if (err) {
        setError(err);
      } else {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    setSubmitting(true);
    await logout();
    setSubmitting(false);
    onClose();
  }

  if (user) {
    return (
      <Modal title="Account" onClose={onClose}>
        <div className="mt-4 flex flex-col gap-3">
          <p className="text-ink">
            Signed in as{" "}
            <span className="font-semibold text-gold">{user.username}</span>
          </p>
          <p className="text-sm text-muted">{user.email}</p>
          <Button
            type="button"
            variant="destructive"
            disabled={submitting}
            onClick={handleLogout}
          >
            {submitting ? "Signing out…" : "Sign Out"}
          </Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      title={mode === "login" ? "Sign In" : "Create Account"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
        <Input
          type="email"
          placeholder="Email"
          aria-label="Email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {mode === "signup" && (
          <Input
            type="text"
            placeholder="Username (3–20 chars)"
            aria-label="Username"
            required
            minLength={3}
            maxLength={20}
            pattern="[a-zA-Z0-9_\-]{3,20}"
            title="3–20 characters: letters, numbers, _ or -"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        )}
        <Input
          type="password"
          placeholder="Password (min 8 chars)"
          aria-label="Password"
          required
          minLength={mode === "signup" ? 8 : undefined}
          maxLength={mode === "signup" ? 72 : undefined}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting
            ? "Loading…"
            : mode === "login"
              ? "Sign In"
              : "Sign Up"}
        </Button>
        <button
          type="button"
          className="cursor-pointer text-sm text-gold hover:underline"
          onClick={() => {
            setError("");
            setMode(mode === "login" ? "signup" : "login");
          }}
        >
          {mode === "login"
            ? "Need an account? Sign up"
            : "Already have an account? Sign in"}
        </button>
      </form>
    </Modal>
  );
}
