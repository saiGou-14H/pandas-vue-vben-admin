import { requestClient } from '#/api/request';

interface Control {
  id: string;

  url: string;

  fps: number;

  status: string;

  roomId: string;

  createTime: string;
}

interface ControlInfo {
  id: string;

  url: string;

  fps: number;

  status: string;

  roomId: string;

  roomName: string;

  roomAddress: string;

  roomDescription: string;

  roomUrl: string;

  roomStatus: string;

  createTime: string;
}
export async function createControl(data: ControlInfo) {
  return requestClient.post<ControlInfo>('/control/create', data);
}

export async function deleteControl(id: string) {
  return requestClient.delete<Control>(`/control/delete/${id}`);
}

export async function getControl(id: string) {
  return requestClient.get<ControlInfo>(`/control/get/${id}`);
}

export async function getControlList() {
  return requestClient.get<ControlInfo[]>('/control/list');
}

export async function updateControl(data: ControlInfo) {
  return requestClient.put<ControlInfo>('/control/update', data);
}
export async function executeControl(id: string) {
  return requestClient.get<Control>(`/control/execute/${id}`);
}

export async function cancelControl(id: string) {
  return requestClient.get<Control>(`/control/cancel/${id}`);
}

export type { Control, ControlInfo };
