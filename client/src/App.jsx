import { useState } from "react";
import AuthPage from "./AuthPage";
import Dashboard from "./Dashboard";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));

  if (!loggedIn) return <AuthPage onLogin={() => setLoggedIn(true)} />;

  function logout() {
    localStorage.removeItem("token");
    setLoggedIn(false);
  }

  return <Dashboard onLogout={logout} />;
}
