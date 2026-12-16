"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/services/api";
import { useErrorHandler } from "@/hooks/use-error-handler";
import ErrorAlert from "@/components/ErrorAlert";
import AuditLogHeader from "./components/AuditLogHeader";
import AuditLogTable from "./components/AuditLogTable";
import AuditLogPagination from "./components/AuditLogPagination";

import type { ActivityLogItem } from "@/types/audit-log";

export default function AuditLogPage() {
  const [logs, setLogs] = useState<ActivityLogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { error, status, handleError, clearError } = useErrorHandler();

  const fetchLogs = useCallback(async (currentPage: number) => {
    try {
      clearError();
      setLoading(true);

      const res = await api.activity.getAll(currentPage, 15);

      if (res.success) {
        setLogs(res.data);

        if (res.pagination) {
          setTotalPages(res.pagination.totalPages || 1);
        }
      }
    } catch (err) {
      console.error("Failed to fetch activity logs:", err);
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Load logs when the page changes.
    fetchLogs(page);
  }, [page, fetchLogs]);

  return (
    <div>
      <ErrorAlert error={error} status={status} onDismiss={clearError} />
      <AuditLogHeader loading={loading} onRefresh={() => fetchLogs(page)} />

      <div className="data-panel">
        <AuditLogTable logs={logs} loading={loading} />

        <AuditLogPagination
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
