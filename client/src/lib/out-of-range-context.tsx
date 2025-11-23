import { createContext, useContext, useState, useCallback } from "react";

interface OutOfRangeContextType {
  hasAlert: boolean;
  showAlert: () => void;
  clearAlert: () => void;
}

const OutOfRangeContext = createContext<OutOfRangeContextType | undefined>(undefined);

export function OutOfRangeProvider({ children }: { children: React.ReactNode }) {
  const [hasAlert, setHasAlert] = useState(false);

  const showAlert = useCallback(() => {
    setHasAlert(true);
  }, []);

  const clearAlert = useCallback(() => {
    setHasAlert(false);
  }, []);

  return (
    <OutOfRangeContext.Provider value={{ hasAlert, showAlert, clearAlert }}>
      {children}
    </OutOfRangeContext.Provider>
  );
}

export function useOutOfRangeAlert() {
  const context = useContext(OutOfRangeContext);
  if (!context) {
    throw new Error("useOutOfRangeAlert must be used within OutOfRangeProvider");
  }
  return context;
}
