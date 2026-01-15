
export interface Scene {
  timestamp: string;
  action: string;
  description: string;
  setting: string;
}

export interface ScriptResponse {
  title: string;
  summary: string;
  scenes: Scene[];
}

export enum ProcessStatus {
  IDLE = 'idle',
  UPLOADING = 'uploading',
  ANALYZING = 'analyzing',
  SUCCESS = 'success',
  ERROR = 'error'
}
