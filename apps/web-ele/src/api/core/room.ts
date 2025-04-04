import { requestClient } from '#/api/request';

interface RoomInfo {
  id: string;

  description: string;

  url: string;

  address: string;

  name: string;

  createTime: string;
}

export async function getRoomList() {
  return requestClient.get<RoomInfo[]>('/room/list');
}

export async function updateRoom(data: RoomInfo) {
  return requestClient.put<RoomInfo>('/room/update', data);
}

export async function createRoom(data: RoomInfo) {
  return requestClient.post<RoomInfo>('/room/add', data);
}

export async function deleteRoom(id: string) {
  return requestClient.delete<RoomInfo>(`/room/delete/${id}`);
}

export type { RoomInfo };
