import {
  getAdminPassword,
  changeAdminPassword as lsChangeAdminPassword,
  resetCustomerPassword as lsResetCustomerPassword,
  recordCustomerLogin,
} from "@/utils/localStore";
import {
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

export interface CustomerUser {
  name: string;
  mobile: string;
  email?: string;
  password: string;
}

interface AuthContextType {
  customer: CustomerUser | null;
  isAdminLoggedIn: boolean;
  login: (mobile: string, password: string) => boolean;
  signup: (
    name: string,
    mobile: string,
    password: string,
    email?: string,
  ) => boolean;
  logout: () => void;
  adminLogin: (username: string, password: string) => boolean;
  adminLogout: () => void;
  changeAdminPassword: (
    currentPassword: string,
    newPassword: string,
  ) => boolean;
  resetCustomerPassword: (mobile: string, newPassword: string) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const USERS_KEY = "bakery_users";
const SESSION_KEY = "bakery_session";
const ADMIN_SESSION_KEY = "bakery_admin_session";

const ADMIN_USERNAME = "admin";
const ADMIN_MOBILE = "9898284698";

function getUsers(): CustomerUser[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users: CustomerUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function dispatchCartLoad(mobile: string | null) {
  window.dispatchEvent(
    new CustomEvent("bakery:cart:load", { detail: { mobile } }),
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomerState] = useState<CustomerUser | null>(() => {
    try {
      const s = localStorage.getItem(SESSION_KEY);
      return s ? JSON.parse(s) : null;
    } catch {
      return null;
    }
  });

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem(ADMIN_SESSION_KEY) === "true";
  });

  useEffect(() => {
    if (customer) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(customer));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }, [customer]);

  useEffect(() => {
    if (isAdminLoggedIn) {
      localStorage.setItem(ADMIN_SESSION_KEY, "true");
    } else {
      localStorage.removeItem(ADMIN_SESSION_KEY);
    }
  }, [isAdminLoggedIn]);

  const signup = (
    name: string,
    mobile: string,
    password: string,
    email?: string,
  ): boolean => {
    const users = getUsers();
    if (users.find((u) => u.mobile === mobile)) {
      return false;
    }
    const newUser: CustomerUser = { name, mobile, password, email };
    saveUsers([...users, newUser]);
    setCustomerState(newUser);
    recordCustomerLogin(mobile);
    dispatchCartLoad(mobile);
    return true;
  };

  const login = (mobile: string, password: string): boolean => {
    const users = getUsers();
    const user = users.find(
      (u) => u.mobile === mobile && u.password === password,
    );
    if (user) {
      setCustomerState(user);
      recordCustomerLogin(mobile);
      dispatchCartLoad(mobile);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCustomerState(null);
    dispatchCartLoad(null);
  };

  const adminLogin = (username: string, password: string): boolean => {
    const adminPassword = getAdminPassword();
    if (
      (username.trim() === ADMIN_USERNAME ||
        username.trim() === ADMIN_MOBILE) &&
      password === adminPassword
    ) {
      setIsAdminLoggedIn(true);
      return true;
    }
    return false;
  };

  const adminLogout = () => setIsAdminLoggedIn(false);

  const changeAdminPassword = (
    currentPassword: string,
    newPassword: string,
  ): boolean => {
    return lsChangeAdminPassword(currentPassword, newPassword);
  };

  const resetCustomerPassword = (
    mobile: string,
    newPassword: string,
  ): boolean => {
    return lsResetCustomerPassword(mobile, newPassword);
  };

  return (
    <AuthContext.Provider
      value={{
        customer,
        isAdminLoggedIn,
        login,
        signup,
        logout,
        adminLogin,
        adminLogout,
        changeAdminPassword,
        resetCustomerPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function isMobileRegistered(mobile: string): boolean {
  try {
    const users: CustomerUser[] = JSON.parse(
      localStorage.getItem(USERS_KEY) || "[]",
    );
    return users.some((u) => u.mobile === mobile);
  } catch {
    return false;
  }
}
