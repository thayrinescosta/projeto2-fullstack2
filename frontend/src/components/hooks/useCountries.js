import { useCallback } from "react";
import { useApp } from "../../contexts/AppContext";
import { useAuth } from "../../contexts/AuthContext.jsx";

export function useCountries() {
  const { state, dispatch } = useApp();
  const { user } = useAuth();

  const search = useCallback(
    async (query = {}) => {
      dispatch({ type: "SET_QUERY", payload: query });
      dispatch({ type: "FETCH_START" });

      try {
        if (!user || !user.token) {
          throw new Error("Você precisa estar logado para buscar países.");
        }

        const params = new URLSearchParams();
        if (query.name) params.set("name", query.name.trim());
        if (query.region) params.set("region", query.region.trim());
        if (query.code) params.set("code", query.code.trim().toUpperCase());

        const url =
          "/countries" +
          (params.toString() ? `?${params.toString()}` : "");

        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${user.token}`, 
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Erro ao buscar países.");
        }

        dispatch({
          type: "FETCH_SUCCESS",
          payload: Array.isArray(data) ? data : [data],
        });
      } catch (err) {
        dispatch({ type: "FETCH_ERROR", payload: err.message });
      }
    },
    [dispatch, user]
  );

  return { ...state, search };
}