import axios from 'axios';
import { API_CONFIG } from '@/constants/api';

const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Accept': 'application/json',
  },
});

export interface PredictionResult {
  prediction: string;
  confidence: number;
  // Extendable based on what FastAPI backend returns (e.g., status, symptoms, disease etc.)
  status?: string;
  message?: string;
}

/**
 * Uploads local audio recording file to backend for AI analysis
 * @param fileUri Local URI of the recorded audio file
 */
export async function uploadCoughAudio(fileUri: string): Promise<PredictionResult> {
  const formData = new FormData();

  const fileType = fileUri.split('.').pop() || 'm4a';
  const fileName = fileUri.split('/').pop() || `cough_${Date.now()}.${fileType}`;

  // React Native FormData append signature expects a specific file shape
  // Cast as 'any' to bypass DOM FormData browser typescript type checks
  const fileData = {
    uri: fileUri,
    name: fileName,
    type: `audio/${fileType === 'm4a' ? 'm4a' : 'wav'}`,
  } as any;

  formData.append('file', fileData);

  try {
    const response = await apiClient.post<PredictionResult>('/predict', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error: any) {
    console.error('API Error details:', error?.response?.data || error.message);
    throw new Error(
      error?.response?.data?.detail || 
      error?.response?.data?.message || 
      'Failed to upload and analyze audio. Please check backend connection.'
    );
  }
}
