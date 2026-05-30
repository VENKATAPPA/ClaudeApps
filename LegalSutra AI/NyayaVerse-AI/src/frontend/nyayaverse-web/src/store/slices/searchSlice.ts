import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import { apiClient } from '@/lib/api-client'

export interface SearchDocument {
  id: string
  title: string
  content: string
  source: string
  documentType: string
  url?: string
  date?: string
  score: number
}

interface SearchState {
  query: string
  results: SearchDocument[]
  totalFound: number
  isLoading: boolean
  error: string | null
  searchScope: string
  recentSearches: string[]
}

const initialState: SearchState = {
  query: '',
  results: [],
  totalFound: 0,
  isLoading: false,
  error: null,
  searchScope: 'All',
  recentSearches: [],
}

export const performSearch = createAsyncThunk(
  'search/perform',
  async ({ query, scope, top }: { query: string; scope?: string; top?: number }, { rejectWithValue }) => {
    try {
      const response = await apiClient.get('/api/v1/search', {
        params: { q: query, scope: scope || 'All', top: top || 10 },
      })
      return response.data
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || 'Search failed')
    }
  }
)

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setQuery(state, action: PayloadAction<string>) { state.query = action.payload },
    setScope(state, action: PayloadAction<string>) { state.searchScope = action.payload },
    clearResults(state) { state.results = []; state.totalFound = 0; state.query = '' },
    addRecentSearch(state, action: PayloadAction<string>) {
      state.recentSearches = [action.payload, ...state.recentSearches.filter(s => s !== action.payload)].slice(0, 10)
    },
  },
  extraReducers: builder => {
    builder
      .addCase(performSearch.pending, state => { state.isLoading = true; state.error = null })
      .addCase(performSearch.fulfilled, (state, action) => {
        state.isLoading = false
        state.results = action.payload.documents?.map((d: any) => ({ ...d.document, score: d.score })) || []
        state.totalFound = action.payload.totalFound || 0
      })
      .addCase(performSearch.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
  },
})

export const { setQuery, setScope, clearResults, addRecentSearch } = searchSlice.actions
export default searchSlice.reducer
