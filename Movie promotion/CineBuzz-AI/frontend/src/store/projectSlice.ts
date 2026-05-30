import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Project, ProjectStatus, AIJob, JobStatus } from '@types/index';

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  isLoading: boolean;
  error: string | null;
  aiJobs: AIJob[];
}

const initialState: ProjectState = {
  projects: [],
  currentProject: null,
  isLoading: false,
  error: null,
  aiJobs: [],
};

const projectSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setProjects: (state, action: PayloadAction<Project[]>) => {
      state.projects = action.payload;
    },
    setCurrentProject: (state, action: PayloadAction<Project | null>) => {
      state.currentProject = action.payload;
    },
    addProject: (state, action: PayloadAction<Project>) => {
      state.projects.push(action.payload);
    },
    updateProject: (state, action: PayloadAction<Project>) => {
      const index = state.projects.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.projects[index] = action.payload;
        if (state.currentProject?.id === action.payload.id) {
          state.currentProject = action.payload;
        }
      }
    },
    deleteProject: (state, action: PayloadAction<string>) => {
      state.projects = state.projects.filter(p => p.id !== action.payload);
      if (state.currentProject?.id === action.payload) {
        state.currentProject = null;
      }
    },
    addAIJob: (state, action: PayloadAction<AIJob>) => {
      state.aiJobs.push(action.payload);
    },
    updateAIJob: (state, action: PayloadAction<AIJob>) => {
      const index = state.aiJobs.findIndex(j => j.id === action.payload.id);
      if (index !== -1) {
        state.aiJobs[index] = action.payload;
      }
    },
    removeCompletedJob: (state, action: PayloadAction<string>) => {
      state.aiJobs = state.aiJobs.filter(j => j.id !== action.payload);
    },
  },
});

export const {
  setLoading,
  setError,
  setProjects,
  setCurrentProject,
  addProject,
  updateProject,
  deleteProject,
  addAIJob,
  updateAIJob,
  removeCompletedJob,
} = projectSlice.actions;
export default projectSlice.reducer;
