import { useCallback, useEffect, useState } from "react";
import { apiError } from "../utils/format";

/**
 * Run an async loader whenever `deps` change. Returns { data, loading, error, reload, setData }.
 */
export function useLoad(loader, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    Promise.resolve()
      .then(() => {
        if (alive) setState((s) => ({ ...s, loading: true, error: "" }));
        return loader();
      })
      .then((data) => {
        if (alive) setState({ data, loading: false, error: "" });
      })
      .catch((err) => {
        if (alive) setState((s) => ({ ...s, loading: false, error: apiError(err, "Unable to load data") }));
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const setData = useCallback((data) => setState((s) => ({ ...s, data })), []);
  return { ...state, reload, setData };
}

/** Debounce a changing value. */
export function useDebounced(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
