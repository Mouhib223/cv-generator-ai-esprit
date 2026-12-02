/**
 * AI service hooks — TanStack Query mutations over apiClient.
 * Results are returned as proposals; the user must accept or reject them.
 * The adapter sends anonymized data server-side (enforced in Phase 7/8).
 */

import { useMutation } from '@tanstack/react-query'
import { apiClient } from '@/lib/api/client'
import type {
  AiExperienceOptimizationResponse,
  AiSkillsSynthesisResponse,
  AiSummaryResponse,
} from '@/lib/api/types'

export function useGenerateSummary() {
  return useMutation<AiSummaryResponse, Error, string>({
    mutationFn: (cvId: string) => apiClient.generateSummary({ cvId }),
  })
}

export function useSynthesizeSkills() {
  return useMutation<AiSkillsSynthesisResponse, Error, string>({
    mutationFn: (cvId: string) => apiClient.synthesizeSkills({ cvId }),
  })
}

export function useOptimizeExperience() {
  return useMutation<
    AiExperienceOptimizationResponse,
    Error,
    { cvId: string; experienceId: string }
  >({
    mutationFn: ({ cvId, experienceId }) =>
      apiClient.optimizeExperience({ cvId, experienceId }),
  })
}
