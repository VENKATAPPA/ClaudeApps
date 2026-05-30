import { apiClient } from './api-client';
import { Project, Movie, VideoAsset, PaginatedResponse } from '@types/index';

class ProjectService {
  async getProjects(pageNumber: number = 1, pageSize: number = 10): Promise<PaginatedResponse<Project>> {
    const response = await apiClient.get<PaginatedResponse<Project>>(
      `/api/projects?pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.data!;
  }

  async getProject(projectId: string): Promise<Project> {
    const response = await apiClient.get<Project>(`/api/projects/${projectId}`);
    return response.data!;
  }

  async createProject(movieId: string, data: Partial<Project>): Promise<Project> {
    const response = await apiClient.post<Project>(`/api/movies/${movieId}/projects`, data);
    return response.data!;
  }

  async updateProject(projectId: string, data: Partial<Project>): Promise<Project> {
    const response = await apiClient.put<Project>(`/api/projects/${projectId}`, data);
    return response.data!;
  }

  async deleteProject(projectId: string): Promise<void> {
    await apiClient.delete(`/api/projects/${projectId}`);
  }

  async duplicateProject(projectId: string): Promise<Project> {
    const response = await apiClient.post<Project>(`/api/projects/${projectId}/duplicate`);
    return response.data!;
  }

  async getMovies(pageNumber: number = 1, pageSize: number = 10): Promise<PaginatedResponse<Movie>> {
    const response = await apiClient.get<PaginatedResponse<Movie>>(
      `/api/movies?pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    return response.data!;
  }

  async getMovie(movieId: string): Promise<Movie> {
    const response = await apiClient.get<Movie>(`/api/movies/${movieId}`);
    return response.data!;
  }

  async createMovie(data: Partial<Movie>): Promise<Movie> {
    const response = await apiClient.post<Movie>('/api/movies', data);
    return response.data!;
  }

  async updateMovie(movieId: string, data: Partial<Movie>): Promise<Movie> {
    const response = await apiClient.put<Movie>(`/api/movies/${movieId}`, data);
    return response.data!;
  }

  async deleteMovie(movieId: string): Promise<void> {
    await apiClient.delete(`/api/movies/${movieId}`);
  }
}

export const projectService = new ProjectService();
