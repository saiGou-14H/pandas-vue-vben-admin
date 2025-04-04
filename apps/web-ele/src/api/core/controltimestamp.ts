import { requestClient } from '#/api/request';

interface ControlTimestamp {
  id: string;
  controlId: string;
  timestamp: string;
  totalScore: number;
  status: string;
  alert?: string;
  emotionDistribution: Record<string, number>;
  postureDistribution: Record<string, number>;
}

export async function listByControlIdAndTimestamp(
  controlId: string,
  timestamp: string,
) {
  return requestClient.get<ControlTimestamp>(
    `/analyzer/controltimestamp/${controlId}/${timestamp}`,
  );
}

export async function listByControlIdAndTimestampRange(
  controlId: string,
  start_time: string,
  end_time: string,
) {
  return requestClient.get<ControlTimestamp[]>(
    `/analyzer/controltimestamp/list_start_end/${controlId}/${start_time}/${end_time}`,
  );
}

export async function getByMinutesAgo(controlId: string, minutes: number) {
  return requestClient.get<ControlTimestamp[]>(
    `/analyzer/controltimestamp/listByMinutesAgo/${controlId}/${minutes}`,
  );
}

export type { ControlTimestamp };
