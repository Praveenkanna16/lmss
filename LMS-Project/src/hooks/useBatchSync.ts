import { useEffect, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

/**
 * Custom hook for synchronizing batch data across Admin, Teacher, and Student dashboards
 *
 * This hook implements a polling mechanism that:
 * - Automatically refreshes batch data at regular intervals
 * - Invalidates React Query cache to ensure fresh data
 * - Notifies users when batch data is updated
 *
 * @param enabled - Whether to enable auto-sync
 * @param intervalMs - Polling interval in milliseconds (default: 30000 = 30 seconds)
 */
export function useBatchSync(enabled = true, intervalMs = 30000) {
  const queryClient = useQueryClient();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastSyncRef = useRef<number>(Date.now());

  const syncBatchData = useCallback(async () => {
    try {
      // Invalidate all batch-related queries to force refetch
      await queryClient.invalidateQueries({ queryKey: ['batches'] });
      await queryClient.invalidateQueries({ queryKey: ['myBatches'] });
      await queryClient.invalidateQueries({ queryKey: ['teacherBatches'] });
      await queryClient.invalidateQueries({ queryKey: ['allUsers'] });

      lastSyncRef.current = Date.now();

      // Silent refresh - don't show toast on every auto-sync
      console.warn('✅ Batch data synchronized at', new Date().toLocaleTimeString());
    } catch (error) {
      console.error('❌ Failed to sync batch data:', error);
    }
  }, [queryClient]);

  const forceSyncNow = useCallback(async () => {
    await syncBatchData();
    toast.success('Data refreshed successfully', {
      duration: 2000,
      position: 'bottom-right',
    });
  }, [syncBatchData]);

  useEffect(() => {
    if (!enabled) {
      // Clear interval if sync is disabled
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Set up polling interval
    intervalRef.current = setInterval(() => {
      void syncBatchData();
    }, intervalMs);

    // Cleanup on unmount
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [enabled, intervalMs, syncBatchData]);

  // Listen for window focus to sync immediately when user returns
  useEffect(() => {
    const handleFocus = () => {
      const timeSinceLastSync = Date.now() - lastSyncRef.current;
      // If more than 10 seconds since last sync, sync now
      if (timeSinceLastSync > 10000) {
        void syncBatchData();
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [syncBatchData]);

  // Listen for storage events to sync across tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'batch_updated' && e.newValue) {
        void syncBatchData();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [syncBatchData]);

  return {
    syncNow: forceSyncNow,
    lastSyncTime: lastSyncRef.current,
  };
}

/**
 * Trigger a batch update event across all tabs and dashboards
 * Call this after creating/updating/deleting any batch
 */
export function triggerBatchUpdate() {
  // Use localStorage to communicate across tabs
  localStorage.setItem('batch_updated', Date.now().toString());

  // Dispatch custom event for same-tab listeners
  window.dispatchEvent(
    new CustomEvent('batchDataChanged', {
      detail: { timestamp: Date.now() },
    })
  );

  console.warn('🔄 Batch update event triggered');
}

/**
 * Hook to listen for batch update events
 */
export function useBatchUpdateListener(callback: () => void) {
  useEffect(() => {
    const handleBatchUpdate = () => {
      callback();
    };

    window.addEventListener('batchDataChanged', handleBatchUpdate);
    return () => {
      window.removeEventListener('batchDataChanged', handleBatchUpdate);
    };
  }, [callback]);
}
