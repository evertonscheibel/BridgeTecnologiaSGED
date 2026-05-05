import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../services/authService'

export const useDocuments = (filters = {}) => {
  const queryClient = useQueryClient()

  const { data: documents, isLoading } = useQuery({
    queryKey: ['documents', filters],
    queryFn: async () => {
      const response = await api.get('/documents', { params: filters })
      return response.data
    },
  })

  const uploadMutation = useMutation({
    mutationFn: async (formData) => {
      const response = await api.post('/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] })
    },
  })

  return { documents, isLoading, upload: uploadMutation.mutateAsync, isUploading: uploadMutation.isPending }
}
