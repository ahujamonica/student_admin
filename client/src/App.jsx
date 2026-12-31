import { useState } from "react";
import AuthPage from "./AuthPage";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));

  if (!loggedIn) return <AuthPage onLogin={() => setLoggedIn(true)} />;

  function logout() {
    localStorage.removeItem("token");
    setLoggedIn(false);
  }

  return (
    <div className="box">
      <h2>Student dashboard</h2>
      <button onClick={logout}>Log out</button>
    </div>
  );
}
