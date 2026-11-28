import {
  useCallback,
  useMemo,
  useState,
} from "react";
import API from "../services/api";
import AuthContext from "./authContext";
import { DEMO_MODE, demoUser } from '../services/demo';

const TOKEN_KEY = "eventhive_auth_token";
const USER_KEY = "eventhive_auth_user";
function readUser() {
  if (DEMO_MODE) return demoUser;
  const storedUser = localStorage.getItem(USER_KEY);
  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch {
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);

  const saveSession = useCallback((response) => {
    localStorage.setItem(TOKEN_KEY, response.data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(response.data.user));
    setUser(response.data.user);
  }, []);

  const login = useCallback(async (email, password) => {
    const response = await API.post("/auth/login", { email, password });
    saveSession(response);
  }, [saveSession]);

  const register = useCallback(async (fullName, email, password) => {
    const response = await API.post("/auth/register", {
      fullName,
      email,
      password,
    });
    saveSession(response);
  }, [saveSession]);

  const logout = useCallback(() => {
    if (DEMO_MODE) return;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, login, register, logout }),
    [user, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
