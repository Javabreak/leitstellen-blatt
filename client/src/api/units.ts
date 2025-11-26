import { apiClient } from "./client";
import type { CreateUnitPayload, RadioCode, StatusCode, Unit, UpdateUnitPayload } from "./types";

export const getMetadata = async () => {
  const { data } = await apiClient.get<{ statuses: StatusCode[]; radioCodes: RadioCode[] }>("/metadata");
  return data;
};

export const listUnits = async (includeInactive = false) => {
  const { data } = await apiClient.get<Unit[]>("/units", {
    params: { all: includeInactive },
  });
  return data;
};

export const createUnit = async (payload: CreateUnitPayload) => {
  const { data } = await apiClient.post<Unit>("/units", payload);
  return data;
};

export const updateUnit = async (unitId: number, payload: UpdateUnitPayload) => {
  const { data } = await apiClient.put<Unit>(`/units/${unitId}`, payload);
  return data;
};

export const updateUnitStatus = async (unitId: number, statusId: number) => {
  const { data } = await apiClient.patch<Unit>(`/units/${unitId}/status`, { statusId });
  return data;
};

export const archiveUnit = async (unitId: number) => {
  await apiClient.delete(`/units/${unitId}`);
};
