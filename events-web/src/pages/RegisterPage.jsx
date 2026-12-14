import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { register, login } from "../services/api.js";
import { useAuth } from "../auth.jsx";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { saveLogin } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await register(name, email, password);
      // after sign up we log in at once, so the user does not type it again
      saveLogin(await login(email, password));
      navigate("/");
    } catch (err) {
      setError(err.message); // for example "Email already used"
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Sign up</h1>
      {error && <p className="error" role="alert">{error}</p>}

      <label htmlFor="name">Name</label>
      <input id="name" value={name} onChange={e => setName(e.target.value)} />

      <label htmlFor="email">Email</label>
      <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} />

      <label htmlFor="password">Password (at least 8 characters)</label>
      <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} />

      <p className="info">
        We save your name and email for your account. Please read our{" "}
        <Link to="/privacy">privacy notice</Link>.
      </p>

      <button>Sign up</button>
      <p>Already have an account? <Link to="/login">Log in</Link></p>
    </form>
  );
}
