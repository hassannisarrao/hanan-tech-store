import { useEffect, useState } from 'react';
import { ordersApi, productsApi } from '../lib/api.js';

export function useProducts(params = {}, options = {}) {
  const { skip = false } = options;
  const [state, setState] = useState({ items: [], pagination: null, loading: !skip, error: null });
  const paramsKey = JSON.stringify(params);

  useEffect(() => {
    if (skip) {
      setState({ items: [], pagination: null, loading: false, error: null });
      return undefined;
    }
    const controller = new AbortController();
    setState((previous) => ({ ...previous, loading: true, error: null }));

    productsApi
      .list(params, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setState({ items: data.items, pagination: data.pagination, loading: false, error: null });
      })
      .catch((error) => {
        if (controller.signal.aborted || error.name === 'AbortError') return;
        setState((previous) => ({ ...previous, loading: false, error: error.message }));
      });

    return () => controller.abort();
  }, [paramsKey, skip]);

  return state;
}

export function useProduct(identifier) {
  const [state, setState] = useState({ item: null, loading: true, error: null });

  useEffect(() => {
    if (!identifier) return undefined;
    const controller = new AbortController();
    setState({ item: null, loading: true, error: null });

    productsApi
      .get(identifier, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setState({ item: data.item, loading: false, error: null });
      })
      .catch((error) => {
        if (controller.signal.aborted || error.name === 'AbortError') return;
        setState({ item: null, loading: false, error: error.message });
      });

    return () => controller.abort();
  }, [identifier]);

  return state;
}

export function useCategories() {
  const [state, setState] = useState({ items: [], loading: true, error: null });

  useEffect(() => {
    const controller = new AbortController();

    productsApi
      .categories({ signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setState({ items: data.items, loading: false, error: null });
      })
      .catch((error) => {
        if (controller.signal.aborted || error.name === 'AbortError') return;
        setState({ items: [], loading: false, error: error.message });
      });

    return () => controller.abort();
  }, []);

  return state;
}

export function useOrder(orderNumber) {
  const [state, setState] = useState({ order: null, loading: true, error: null });

  useEffect(() => {
    if (!orderNumber) return undefined;
    const controller = new AbortController();

    ordersApi
      .lookup(orderNumber, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setState({ order: data.order, loading: false, error: null });
      })
      .catch((error) => {
        if (controller.signal.aborted || error.name === 'AbortError') return;
        setState({ order: null, loading: false, error: error.message });
      });

    return () => controller.abort();
  }, [orderNumber]);

  return state;
}
