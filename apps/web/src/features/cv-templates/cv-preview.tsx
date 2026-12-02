/**
 * CvPreview — renders the correct template for a given CvDetail.
 * Used in both the editor and the template gallery.
 */

import type { CvDetail } from '@/lib/api/types'
import { ClassicTemplate } from './classic-template'
import { ModernTemplate } from './modern-template'
import { MinimalTemplate } from './minimal-template'

interface CvPreviewProps {
  cv: CvDetail
  scale?: number
  className?: string
}

export function CvPreview({ cv, scale = 1, className }: CvPreviewProps) {
  const Template =
    cv.template === 'modern'
      ? ModernTemplate
      : cv.template === 'minimal'
        ? MinimalTemplate
        : ClassicTemplate

  return (
    <div className={className} style={{ overflow: 'hidden' }}>
      <Template cv={cv} scale={scale} />
    </div>
  )
}
