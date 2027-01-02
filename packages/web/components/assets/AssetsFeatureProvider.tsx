"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { fetchAssetsConfig } from "@/lib/assets";

type AssetsFeatureValue = {
  enabled: boolean;
  sharing: boolean;
  community: boolean;
  loading: boolean;
};

const AssetsFeatureContext = createContext<AssetsFeatureValue>({
  enabled: false,
  sharing: false,
  community: false,
  loading: true,
});

export function AssetsFeatureProvider({ children }: { children: ReactNode }) {
  const [value, setValue] = useState<AssetsFeatureValue>({
    enabled: false,
    sharing: false,
    community: false,
    loading: true,
  });

  useEffect(() => {
    let active = true;
    fetchAssetsConfig()
      .then((result) => {
        if (active) {
          setValue({
            enabled: result.assets === true,
            sharing: result.sharing !== false,
            community: result.community !== false,
            loading: false,
          });
        }
      })
      .catch(() => {
        if (active) {
          setValue({
            enabled: false,
            sharing: false,
            community: false,
            loading: false,
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <AssetsFeatureContext.Provider value={value}>
      {children}
    </AssetsFeatureContext.Provider>
  );
}

export function useAssetsFeature(): AssetsFeatureValue {
  return useContext(AssetsFeatureContext);
}
