import { useEffect, useState } from "react";
import type { Client } from "@pawnsystem/shared/models/client.model";
import { clientApi } from "../../api/client";

export const useClientSearch = (
  firstName: string,
  lastName: string,
  dateOfBirth = "",
  searchRequestKey = 0,
) => {
  const [results, setResults] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasCompletedSearch, setHasCompletedSearch] = useState(false);
  const [completedQueryKey, setCompletedQueryKey] = useState("");

  useEffect(() => {
    const normalizedFirst = firstName.trim().toLowerCase();
    const normalizedLast = lastName.trim().toLowerCase();
    const normalizedDob = dateOfBirth.trim();
    const queryKey = `${normalizedFirst}|${normalizedLast}|${normalizedDob}`;
    const hasQuery = Boolean(
      normalizedFirst || normalizedLast || normalizedDob,
    );

    if (!hasQuery) {
      setResults([]);
      setLoading(false);
      setError("");
      setHasCompletedSearch(false);
      setCompletedQueryKey("");
      return;
    }

    const controller = new AbortController();

    const run = async () => {
      setResults([]);
      setError("");
      setHasCompletedSearch(false);
      setLoading(true);
      try {
        const data = normalizedDob
          ? await clientApi.searchClientsByDob(normalizedDob, controller.signal)
          : await clientApi.searchClients(
              normalizedFirst,
              normalizedLast,
              controller.signal,
            );
        if (controller.signal.aborted) return;
        setResults(data);
        setCompletedQueryKey(queryKey);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Failed to search clients", err);
        setError(
          err instanceof Error ? err.message : "Unable to search clients.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setHasCompletedSearch(true);
        }
      }
    };
    void run();
    return () => {
      controller.abort();
    };
  }, [firstName, lastName, dateOfBirth, searchRequestKey]);

  return { results, loading, error, hasCompletedSearch, completedQueryKey };
};
