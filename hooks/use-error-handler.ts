"use client";

import { useState, useCallback } from "react";
import { getErrorMessage, getErrorStatus } from "@/lib/error-handler";

export function useErrorHandler() {
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<number | null>(null);

  const handleError = useCallback((err: unknown) => {
    setError(getErrorMessage(err));
    setStatus(getErrorStatus(err));
  }, []);

  const clearError = useCallback(() => {
    setError(null);
    setStatus(null);
  }, []);

  return {
    error,
    status,
    handleError,
    clearError,
    hasError: error !== null,
  };
}
