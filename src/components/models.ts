import type { ModelId } from '../data/types.ts'

export const MODEL_LABEL: Record<ModelId, string> = { murni: 'Murni', gtrans: 'GTrans', hybrid: 'Hybrid' }

export const MODEL_ORDER: readonly ModelId[] = ['hybrid', 'gtrans', 'murni']

export const MODEL_COLOR: Record<ModelId, string> = {
  murni: 'var(--series-murni)',
  gtrans: 'var(--series-gtrans)',
  hybrid: 'var(--primary)',
}

export const MODEL_DASH: Record<ModelId, string | undefined> = { murni: '6 5', gtrans: '2 3', hybrid: undefined }

export const MODEL_SHAPE: Record<ModelId, 'circle' | 'square' | 'triangle'> = {
  murni: 'circle',
  gtrans: 'square',
  hybrid: 'triangle',
}
