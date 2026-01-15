
export interface ImageState {
  original: string | null;
  edited: string | null;
  mimeType: string | null;
}

export interface EditRequest {
  prompt: string;
  image: string;
  mimeType: string;
}
