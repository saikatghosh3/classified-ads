"use client";

import { useRef } from "react";
import { Provider } from "react-redux";
import { makeStore } from "./index";
import { setUser } from "./authSlice";

export default function StoreProvider({ children, initialUser = null }) {
  const storeRef = useRef(null);

  if (!storeRef.current) {
    storeRef.current = makeStore();
    storeRef.current.dispatch(setUser(initialUser));
  }

  return <Provider store={storeRef.current}>{children}</Provider>;
}
