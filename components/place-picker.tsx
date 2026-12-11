"use client";

import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronDown, LoaderCircle, LocateFixed, MapPin } from "lucide-react";
import { useState } from "react";
import { stateName } from "@/lib/cidades";
import { FILTER_CHEVRON, FILTER_PANEL, FILTER_ROW, FILTER_TRIGGER, moveFocus } from "./filter-ui";
import type { HomeStateStatus } from "./use-home-state";

export type StateGroup = { uf: string; count: number; cities: [string, number][] };

function plural(n: number) {
  return `${n} ${n === 1 ? "evento" : "eventos"}`;
}

export function placeLabel(value: string) {
  const [city, uf] = value.split("|");
  return uf === undefined ? stateName(city) : `${city}, ${uf}`;
}

type HomeState = { status: HomeStateStatus; uf: string | null; locate: () => void };

function homeStateDetail({ status, uf }: HomeState, count: number) {
  switch (status) {
    case "asking":
      return "Procurando sua localização";
    case "on":
      return `${stateName(uf!)} · ${plural(count)}`;
    case "empty":
      return "Nenhum evento no seu estado";
    case "denied":
      return "Localização bloqueada. Libere no ícone ao lado do endereço do site";
    default:
      return "Não achamos sua localização. Toque para tentar de novo";
  }
}

type Props = {
  value: string;
  states: StateGroup[];
  total: number;
  homeState: HomeState;
  onChange: (value: string) => void;
};

function Row({ selected, onClick, label, count, className = "" }: {
  selected: boolean;
  onClick: () => void;
  label: string;
  count: number;
  className?: string;
}) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={`${FILTER_ROW} ${className}`}>
      <span className={`truncate ${selected ? "font-semibold" : ""}`}>{label}</span>
      <span className="ml-auto tabular-nums text-graphite">{count}</span>
      <Check className={`size-4 shrink-0 ${selected ? "" : "invisible"}`} aria-hidden />
    </button>
  );
}

export function PlacePicker({ value, states, total, homeState, onChange }: Props) {
  const [open, setOpen] = useState(false);

  function choose(next: string) {
    onChange(next);
    setOpen(false);
  }

  const label = value ? placeLabel(value) : "Qualquer local";
  const homeUf = homeState.status === "on" ? homeState.uf : null;
  const homeCount = states.find((s) => s.uf === homeUf)?.count ?? 0;
  const homeActionable = homeState.status === "on" || homeState.status === "unavailable";

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className={FILTER_TRIGGER} aria-label={`Local: ${label}`}>
        <MapPin className="size-4 shrink-0" aria-hidden />
        <span className="truncate">{label}</span>
        <ChevronDown className={FILTER_CHEVRON} aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          collisionPadding={16}
          className={`${FILTER_PANEL} w-[max(var(--radix-popover-trigger-width),18rem)] max-w-[calc(100vw-2rem)] overflow-hidden`}
        >
          <div
            role="group"
            aria-label="Escolher local"
            onKeyDown={moveFocus}
            className="max-h-[min(26rem,calc(var(--radix-popover-content-available-height)-1rem))] overflow-y-auto overscroll-contain py-1"
          >
            {homeState.status !== "unsupported" ? (
              <>
                <button
                  type="button"
                  disabled={!homeActionable}
                  aria-pressed={homeUf !== null && value === homeUf}
                  onClick={() => (homeUf ? choose(homeUf) : homeState.locate())}
                  className={`${FILTER_ROW} items-start py-3`}
                >
                  {homeState.status === "asking" ? (
                    <LoaderCircle className="mt-0.5 size-4 shrink-0 animate-spin" aria-hidden />
                  ) : (
                    <LocateFixed className="mt-0.5 size-4 shrink-0" aria-hidden />
                  )}
                  <span className="min-w-0">
                    <span className="block font-semibold">Seu estado</span>
                    <span className="mt-0.5 block text-[0.8rem] text-graphite">{homeStateDetail(homeState, homeCount)}</span>
                  </span>
                  {homeUf !== null && value === homeUf ? (
                    <Check className="ml-auto mt-0.5 size-4 shrink-0" aria-hidden />
                  ) : null}
                </button>
                <div className="mx-3 my-1 h-0.5 bg-ink/10" aria-hidden />
              </>
            ) : null}
            <Row selected={value === ""} onClick={() => choose("")} label="Todos os locais" count={total} />
            {states.map((s) => (
              <div key={s.uf} className="mt-1 border-t-2 border-ink/10 pt-1">
                <Row
                  selected={value === s.uf}
                  onClick={() => choose(s.uf)}
                  label={stateName(s.uf)}
                  count={s.count}
                  className="font-medium"
                />
                {s.cities.map(([key, count]) => (
                  <Row
                    key={key}
                    selected={value === key}
                    onClick={() => choose(key)}
                    label={key.split("|")[0]}
                    count={count}
                    className="pl-7"
                  />
                ))}
              </div>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
