import { createContext, useState, useEffect, ReactNode } from "react";
import authApi from "../api/AuthApi";

interface IUserInfo {
  role: string;
  email: string;
  userName?: string;
  displayName?: string;
  id?: string;
}

interface IUserContext {
  userInfo: IUserInfo;
  isLoggedIn: boolean;
  isInitialized: boolean;
  updateUserInfo: (userData: IUserInfo, token?: string) => void;
  resetUserInfo: () => void;
  checkAuthStatus: () => boolean;
  isAdmin?: boolean;
}

export const initialUserInfo: IUserInfo = {
  role: "",
  email: "",
  userName: "",
};

const UserContext = createContext<IUserContext>({
  userInfo: initialUserInfo,
  isLoggedIn: false,
  isInitialized: false,
  updateUserInfo: () => {},
  resetUserInfo: () => {},
  checkAuthStatus: () => false,
});

interface UserContextProviderProps {
  children: ReactNode;
}

export const UserContextProvider = ({ children }: UserContextProviderProps) => {
  const [userInfo, setUserInfo] = useState<IUserInfo>(initialUserInfo);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const clearLegacyStorage = () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("userInfo");
    } catch {
      // Ignore storage access errors
    }
  };

  const checkAuthStatus = (): boolean => {
    return Boolean(isLoggedIn && userInfo?.role && userInfo?.email && userInfo?.userName);
  };

  useEffect(() => {
    let active = true;

    const initializeAuth = async () => {
      // Remove any legacy localStorage token/userInfo from previous builds
      clearLegacyStorage();

      try {
        const response = (await authApi.getCurrentUser()) as any;
        if (!active) return;

        if (response?.status && response.user?.email && response.user?.role) {
          setUserInfo({
            id: response.user.id,
            email: response.user.email,
            role: response.user.role,
            userName: response.user.userName,
          });
          setIsLoggedIn(true);
        } else {
          setUserInfo(initialUserInfo);
          setIsLoggedIn(false);
        }
      } catch {
        if (!active) return;
        setUserInfo(initialUserInfo);
        setIsLoggedIn(false);
      } finally {
        if (active) {
          setIsInitialized(true);
        }
      }
    };

    initializeAuth();
    return () => {
      active = false;
    };
  }, []);

  const updateUserInfo = (userData: IUserInfo) => {
    clearLegacyStorage();
    if (userData.email && userData.role && userData.userName) {
      setUserInfo(userData);
      setIsLoggedIn(true);
    } else {
      setUserInfo(initialUserInfo);
      setIsLoggedIn(false);
    }
  };

  const resetUserInfo = () => {
    setUserInfo(initialUserInfo);
    setIsLoggedIn(false);
    clearLegacyStorage();
    // Ask server to clear the HttpOnly auth cookie (JS cannot delete HttpOnly cookies directly)
    authApi.signOut().catch(() => {});
  };

  const context = {
    userInfo,
    isLoggedIn,
    isInitialized,
    updateUserInfo,
    resetUserInfo,
    checkAuthStatus,
    isAdmin:
      userInfo.role === "ADMIN" ||
      userInfo.role === "SUPER_ADMIN" ||
      userInfo.role === "DIRECTOR",
  };

  return <UserContext.Provider value={context}>{children}</UserContext.Provider>;
};

export default UserContext;
