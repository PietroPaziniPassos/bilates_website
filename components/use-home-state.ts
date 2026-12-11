"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { stateAt } from "@/lib/cidades";

export type HomeStateStatus = "unsupported" | "asking" | "on" | "empty" | "denied" | "unavailable";

const GEO_OPTIONS: PositionOptions = { enableHighAccuracy: false, maximumAge: 10 * 60_000, timeout: 10_000 };

// A permissão é pedida ao abrir a página (decisão do Pietro); o status fica exposto para o
// seletor de Local explicar quando o filtro não pode ligar, em vez de falhar calado.
export function useHomeState(ufsWithEvents: Set<string>, onFound: (uf: string, manual: boolean) => void) {
  const [status, setStatus] = useState<HomeStateStatus>("asking");
  const [uf, setUf] = useState<string | null>(null);
  const latest = useRef({ ufsWithEvents, onFound });
  useEffect(() => {
    latest.current = { ufsWithEvents, onFound };
  });

  const locate = useCallback((manual: boolean) => {
    if (!("geolocation" in navigator)) {
      setStatus("unsupported");
      return;
    }
    if (manual) setStatus("asking");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const found = stateAt([coords.latitude, coords.longitude]);
        if (!found || !latest.current.ufsWithEvents.has(found)) {
          setUf(null);
          setStatus("empty");
          return;
        }
        setUf(found);
        setStatus("on");
        latest.current.onFound(found, manual);
      },
      (err) => setStatus(err.code === 1 ? "denied" : "unavailable"),
      GEO_OPTIONS,
    );
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- pedido único ao montar
    locate(false);
  }, [locate]);

  return { status, uf, locate: () => locate(true) };
}
