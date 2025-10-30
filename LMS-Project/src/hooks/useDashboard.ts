import { useQuery } from '@tanstack/react-query';
import { apiService } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

export const useStudentDashboard = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['student-dashboard', user?._id],
    queryFn: () => apiService.getStudentDashboardData(),
    enabled: !!user && user.role === 'student',
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
    refetchOnWindowFocus: false,
    retry: (failureCount, error: any) => {
      // Don't retry on authentication errors
      if (error?.status === 401) return false;
      return failureCount < 2;
    },
  });
};

export const useTeacherDashboard = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['teacher-dashboard', user?._id],
    queryFn: () => apiService.getTeacherDashboardData(),
    enabled: !!user && user.role === 'teacher',
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
    refetchOnWindowFocus: false,
    retry: (failureCount, error: any) => {
      // Don't retry on authentication errors
      if (error?.status === 401) return false;
      return failureCount < 2;
    },
  });
};

export const useAdminDashboard = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['admin-dashboard', user?._id],
    queryFn: () => apiService.getAdminDashboardData(),
    enabled: !!user && user.role === 'admin',
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 15 * 60 * 1000, // Refetch every 15 minutes
    refetchOnWindowFocus: false,
    retry: (failureCount, error: any) => {
      // Don't retry on authentication errors
      if (error?.status === 401) return false;
      return failureCount < 2;
    },
  });
};
