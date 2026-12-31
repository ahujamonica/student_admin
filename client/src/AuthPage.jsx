import { useState } from "react";
import { api } from "./api";

export default function AuthPage({ onLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault(); // stops the page from reloading
    setError("");
    try {
      const data = await api(
        isSignup ? "/auth/signup" : "/auth/login",
        "POST",
        { email, password },
      );
      localStorage.setItem("token", data.token);
      onLogin();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="box" onSubmit={handleSubmit}>
      <h2>{isSignup ? "Sign up" : "Log in"}</h2>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      {error && <p className="error">{error}</p>}
      <button type="submit">{isSignup ? "Sign up" : "Log in"}</button>
      <button
        type="button"
        className="link"
        onClick={() => {
          setIsSignup(!isSignup);
          setError("");
        }}
      >
        {isSignup ? "Already have an account? Log in" : "New here? Sign up"}
      </button>
    </form>
  );
}
