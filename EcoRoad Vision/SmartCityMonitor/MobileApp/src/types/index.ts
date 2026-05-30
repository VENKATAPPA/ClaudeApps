export interface Detection {
  id: string;
  type: string;
  severity: string;
  confidence: number;
  lat: number;
  lon: number;
  imageUri?: string;
  timestamp: string;
  synced: boolean;
}

export interface GpsCoords {
  lat: number;
  lon: number;
  accuracy?: number;
}

export interface ScanSession {
  id: string;
  startedAt: string;
  endedAt?: string;
  detections: Detection[];
  distanceKm: number;
}
