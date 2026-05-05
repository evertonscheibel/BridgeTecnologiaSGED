import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../services/authService'

export const useEmployees = (search = '') => {
  const queryClient = useQueryClient()

  const { data: employees, isLoading, error } = useQuery({
    queryKey: ['employees', search],
    queryFn: async () => {
      const response = await api.get('/employees', { params: { search } })
      return response.data
    },
  })

  const updateEmployee = useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await api.put(`/employees/${id}`, data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] })
    },
  })

  return { 
    employees, 
    isLoading, 
    error,
    update: updateEmployee.mutateAsync 
  }
}
