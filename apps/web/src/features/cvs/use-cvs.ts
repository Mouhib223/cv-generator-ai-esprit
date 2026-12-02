/**
 * CV service hooks — TanStack Query wrappers over apiClient.
 * The UI never imports the adapter directly.
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { apiClient } from '@/lib/api/client'
import type { CreateCvPayload, UpdateCvPayload } from '@/lib/api/types'

export const CV_KEYS = {
  all: ['cvs'] as const,
  detail: (id: string) => ['cvs', id] as const,
  versions: (id: string) => ['cvs', id, 'versions'] as const,
}

export function useCvList() {
  return useQuery({
    queryKey: CV_KEYS.all,
    queryFn: () => apiClient.listCvs(),
  })
}

export function useCv(id: string) {
  return useQuery({
    queryKey: CV_KEYS.detail(id),
    queryFn: () => apiClient.getCv(id),
    enabled: Boolean(id),
  })
}

export function useCreateCv() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateCvPayload) => apiClient.createCv(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CV_KEYS.all })
      toast.success('CV créé avec succès.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Impossible de créer le CV.')
    },
  })
}

export function useUpdateCv(cvId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateCvPayload) => apiClient.updateCv(cvId, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(CV_KEYS.detail(cvId), updated)
      void queryClient.invalidateQueries({ queryKey: CV_KEYS.all })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Impossible de sauvegarder.')
    },
  })
}

export function useDeleteCv() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => apiClient.deleteCv(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CV_KEYS.all })
      toast.success('CV supprimé.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Impossible de supprimer le CV.')
    },
  })
}

export function useDuplicateCv() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => apiClient.duplicateCv(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CV_KEYS.all })
      toast.success('CV dupliqué.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Impossible de dupliquer le CV.')
    },
  })
}

export function useCvVersions(cvId: string) {
  return useQuery({
    queryKey: CV_KEYS.versions(cvId),
    queryFn: () => apiClient.listVersions(cvId),
    enabled: Boolean(cvId),
  })
}

export function useCreateVersion(cvId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (label: string) => apiClient.createVersion(cvId, label),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CV_KEYS.versions(cvId) })
      toast.success('Version sauvegardée.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Impossible de sauvegarder la version.')
    },
  })
}

export function useRestoreVersion(cvId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (versionId: string) =>
      apiClient.restoreVersion(cvId, versionId),
    onSuccess: (restored) => {
      queryClient.setQueryData(CV_KEYS.detail(cvId), restored)
      void queryClient.invalidateQueries({ queryKey: CV_KEYS.all })
      toast.success('Version restaurée.')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Impossible de restaurer la version.')
    },
  })
}
