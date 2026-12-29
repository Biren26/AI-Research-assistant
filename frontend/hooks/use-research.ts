"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { errorMessage, isAbort } from "@/services/api-client";
import { getResearch, listResearch } from "@/services/research";
import { isActive } from "@/lib/format";
import type { Research, ResearchListItem } from "@/types";

const POLL_INTERVAL_MS = 3000;

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useResearchList() {
  const [state, setState] = useState<AsyncState<ResearchListItem[]>>({
    data: null,
    loading: true,
    error: null,
  });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    listResearch(controller.signal)
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((error: unknown) => {
        if (isAbort(error)) return;
        setState({ data: null, loading: false, error: errorMessage(error) });
      });

    return () => controller.abort();
  }, [version]);

  const reload = useCallback(() => {
    setState((current) => ({ ...current, loading: true, error: null }));
    setVersion((v) => v + 1);
  }, []);

  const removeLocal = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      data: current.data?.filter((item) => item.id !== id) ?? null,
    }));
  }, []);

  return { ...state, reload, removeLocal };
}

/**
 * Loads one research record and polls only while it is pending/processing.
 * Polling stops on completion/failure and on unmount.
 */
export function useResearch(id: string) {
  const [state, setState] = useState<AsyncState<Research>>({
    data: null,
    loading: true,
    error: null,
  });
  const [version, setVersion] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const data = await getResearch(id, controller.signal);
        setState({ data, loading: false, error: null });

        if (isActive(data.status)) {
          timer.current = setTimeout(load, POLL_INTERVAL_MS);
        }
      } catch (error) {
        if (isAbort(error)) return;
        setState((current) => ({ ...current, loading: false, error: errorMessage(error) }));
      }
    };

    void load();

    return () => {
      controller.abort();
      if (timer.current) clearTimeout(timer.current);
    };
  }, [id, version]);

  /** Restart loading (and polling), e.g. after a retry. */
  const restart = useCallback(() => setVersion((v) => v + 1), []);

  return { ...state, restart };
}
