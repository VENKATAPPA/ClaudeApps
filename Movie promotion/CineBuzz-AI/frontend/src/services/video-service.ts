import { apiClient } from './api-client';
import { VideoAsset, SceneDetection, AssetStatus } from '@types/index';

interface UploadResponse {
  asset: VideoAsset;
  uploadUrl: string;
}

class VideoService {
  async uploadVideo(
    projectId: string,
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<VideoAsset> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('projectId', projectId);

    const response = await apiClient.upload<VideoAsset>(
      '/api/videos/upload',
      formData,
      onProgress
    );
    return response.data!;
  }

  async getAssets(projectId: string): Promise<VideoAsset[]> {
    const response = await apiClient.get<VideoAsset[]>(`/api/projects/${projectId}/assets`);
    return response.data!;
  }

  async getAsset(assetId: string): Promise<VideoAsset> {
    const response = await apiClient.get<VideoAsset>(`/api/videos/${assetId}`);
    return response.data!;
  }

  async deleteAsset(assetId: string): Promise<void> {
    await apiClient.delete(`/api/videos/${assetId}`);
  }

  async detectScenes(assetId: string): Promise<SceneDetection[]> {
    const response = await apiClient.post<SceneDetection[]>(`/api/videos/${assetId}/detect-scenes`);
    return response.data!;
  }

  async analyzeEmotions(assetId: string): Promise<any> {
    const response = await apiClient.post<any>(`/api/videos/${assetId}/analyze-emotions`);
    return response.data!;
  }

  async generateThumbnail(assetId: string, timestamp: number): Promise<string> {
    const response = await apiClient.post<{ thumbnailUrl: string }>(
      `/api/videos/${assetId}/generate-thumbnail`,
      { timestamp }
    );
    return response.data!.thumbnailUrl;
  }
}

export const videoService = new VideoService();
