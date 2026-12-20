import { createContext, useContext, useState } from "react";

// Shares the logged-in user with every page (React Context)
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [name, setName] = useState(localStorage.getItem("name"));
  const [userId, setUserId] = useState(Number(localStorage.getItem("userId")) || null);

  // data from the API: { token, name, userId }
  function saveLogin(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("name", data.name);
    localStorage.setItem("userId", data.userId);
    setName(data.name);
    setUserId(data.userId);
  }

  function logout() {
    localStorage.clear();
    setName(null);
    setUserId(null);
  }

  return (
    <AuthContext.Provider value={{ name, userId, saveLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// this small hook lives with its provider, so the lint rule is off for one line
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
