import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { login } from "../services/api.js";
import { useAuth } from "../auth.jsx";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { saveLogin } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      // first the API, then save the token
      saveLogin(await login(email, password));
      navigate("/");
    } catch (err) {
      setError(err.message); // for example "Wrong email or password"
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Log in</h1>
      {error && <p className="error" role="alert">{error}</p>}

      <label htmlFor="email">Email</label>
      <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} />

      <label htmlFor="password">Password</label>
      <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} />

      <button>Log in</button>
      <p>No account yet? <Link to="/register">Sign up</Link></p>
    </form>
  );
}
