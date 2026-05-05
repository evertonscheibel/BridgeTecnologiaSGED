import { useQuery } from '@tanstack/react-query'
import api from '../services/authService'

export const useAudit = (filters = {}) => {
  const { data: auditLogs, isLoading, error } = useQuery({
    queryKey: ['audit-logs', filters],
    queryFn: async () => {
      const response = await api.get('/audit-logs', { params: { ...filters, take: 50 } })
      return response.data
    },
    // Refetch more often for audit logs if needed, but 30s is fine
    staleTime: 30000 
  })

  return { 
    auditLogs, 
    isLoading, 
    error
  }
}
