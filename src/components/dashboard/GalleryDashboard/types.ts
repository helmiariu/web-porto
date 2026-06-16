export interface SoftwareTool {
  id?: number;
  name: string;
  slug: string;
  iconType: "iconify" | "custom_r2";
  iconValue: string;
  color?: string;
}

export interface AlbumFile {
  key: string;
  name: string;
  size: number;
}

export interface Album {
  albumSlug: string;
  title: string;
  files: AlbumFile[];
  softwareList: string[];
  isFeatured?: boolean;
  isHidden?: boolean;
}

export interface UploadStatus {
  fileName: string;
  progress: number;
  status: 'idle' | 'uploading' | 'completed' | 'failed';
  error?: string;
}
