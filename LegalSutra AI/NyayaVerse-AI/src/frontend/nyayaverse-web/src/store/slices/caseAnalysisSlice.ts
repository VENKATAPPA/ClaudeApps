import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import { apiClient } from '@/lib/api-client'

export interface CaseAnalysisResult {
  winningProbability: number
  bailProbability?: number
  settlementProbability: number
  overallRiskScore: number
  aiSummary: string
  positivePoints: LegalPoint[]
  negativePoints: LegalPoint[]
  riskFactors: RiskFactor[]
  similarJudgments: SimilarJudgment[]
  missingEvidence: string[]
  constitutionalConflicts: ConstitutionalConflict[]
  recommendations: string[]
  confidenceScore: number
  processingTimeMs: number
}

export interface LegalPoint { point: string; section: string; strength: number; category: string }
export interface RiskFactor { factor: string; level: 'Low' | 'Medium' | 'High' | 'Critical'; description: string; mitigation: string }
export interface SimilarJudgment { caseTitle: string; citation: string; similarity: number; outcome: string; relevance: string }
export interface ConstitutionalConflict { article: string; issue: string; impact: string }

interface CaseAnalysisState {
  currentAnalysis: CaseAnalysisResult | null
  analyses: { id: string; title: string; caseType: string; createdAt: string }[]
  isLoading: boolean
  uploadProgress: number
  error: string | null
}

const initialState: CaseAnalysisState = {
  currentAnalysis: null,
  analyses: [],
  isLoading: false,
  uploadProgress: 0,
  error: null,
}

export const analyzeCase = createAsyncThunk(
  'caseAnalysis/analyze',
  async (request: {
    caseTitle: string
    caseType: string
    caseDescription: string
    sections?: string[]
    courtLevel?: string
    documentText?: string
  }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/api/v1/case-analysis/analyze', request)
      return response.data
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || 'Analysis failed')
    }
  }
)

export const analyzeCaseDocument = createAsyncThunk(
  'caseAnalysis/analyzeDocument',
  async (formData: FormData, { dispatch, rejectWithValue }) => {
    try {
      // First upload and OCR the document
      dispatch(setUploadProgress(20))
      const ocrResponse = await apiClient.post('/api/v1/ocr/legal-document', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          const pct = Math.round((e.loaded * 60) / (e.total || 1))
          dispatch(setUploadProgress(pct))
        },
      })
      dispatch(setUploadProgress(70))

      const documentText = ocrResponse.data.ocrResult.fullText
      const metadata = JSON.parse(formData.get('metadata') as string || '{}')

      const analysisResponse = await apiClient.post('/api/v1/case-analysis/analyze', {
        ...metadata,
        documentText,
      })
      dispatch(setUploadProgress(100))
      return analysisResponse.data
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || 'Document analysis failed')
    }
  }
)

const caseAnalysisSlice = createSlice({
  name: 'caseAnalysis',
  initialState,
  reducers: {
    clearAnalysis(state) { state.currentAnalysis = null; state.error = null },
    setUploadProgress(state, action: PayloadAction<number>) { state.uploadProgress = action.payload },
  },
  extraReducers: builder => {
    builder
      .addCase(analyzeCase.pending, state => { state.isLoading = true; state.error = null; state.currentAnalysis = null })
      .addCase(analyzeCase.fulfilled, (state, action) => { state.isLoading = false; state.currentAnalysis = action.payload })
      .addCase(analyzeCase.rejected, (state, action) => { state.isLoading = false; state.error = action.payload as string })
      .addCase(analyzeCaseDocument.pending, state => { state.isLoading = true; state.error = null; state.uploadProgress = 0 })
      .addCase(analyzeCaseDocument.fulfilled, (state, action) => { state.isLoading = false; state.currentAnalysis = action.payload })
      .addCase(analyzeCaseDocument.rejected, (state, action) => { state.isLoading = false; state.error = action.payload as string })
  },
})

export const { clearAnalysis, setUploadProgress } = caseAnalysisSlice.actions
export default caseAnalysisSlice.reducer
