import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  archiveUnit,
  createUnit,
  getMetadata,
  listUnits,
  updateUnit,
  updateUnitStatus,
} from "./units";
import type { CreateUnitPayload, Unit, UpdateUnitPayload } from "./types";

export const metadataKey = ["metadata"] as const;
export const unitsKey = (all = false) => ["units", { all }] as const;

const sortUnits = (units: Unit[]) =>
  [...units].sort((a, b) => {
    if (b.priority !== a.priority) {
      return b.priority - a.priority;
    }
    return a.callsign.localeCompare(b.callsign, "de");
  });

const updateUnitCaches = (
  queryClient: ReturnType<typeof useQueryClient>,
  updater: (units: Unit[]) => Unit[],
) => {
  [false, true].forEach((flag) => {
    queryClient.setQueryData<Unit[]>(unitsKey(flag), (oldUnits) => {
      if (!oldUnits) return oldUnits;
      return updater(oldUnits);
    });
  });
};

export const useMetadata = () => {
  return useQuery({
    queryKey: metadataKey,
    queryFn: getMetadata,
    staleTime: 1000 * 60 * 15,
  });
};

export const useUnits = (includeInactive = false) => {
  const intervalMs = includeInactive ? 1000 * 20 : 1000 * 3;

  return useQuery({
    queryKey: unitsKey(includeInactive),
    queryFn: () => listUnits(includeInactive),
    staleTime: 1000,
    gcTime: 1000 * 60 * 5,
    refetchInterval: intervalMs,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: "always",
    refetchOnReconnect: true,
    placeholderData: (previousData) => previousData,
  });
};

export const useCreateUnit = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createUnit,
    onSuccess: (unit) => {
      updateUnitCaches(queryClient, (units) => sortUnits([unit, ...units.filter((existing) => existing.id !== unit.id)]));
      queryClient.invalidateQueries({ queryKey: unitsKey(false) });
    },
  });
};

export const useUpdateUnit = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ unitId, payload }: { unitId: number; payload: UpdateUnitPayload }) =>
      updateUnit(unitId, payload),
    onSuccess: (unit) => {
      updateUnitCaches(queryClient, (units) => sortUnits(units.map((existing) => (existing.id === unit.id ? unit : existing))));
      queryClient.invalidateQueries({ queryKey: unitsKey(false) });
    },
  });
};

export const useUpdateStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ unitId, statusId }: { unitId: number; statusId: number }) =>
      updateUnitStatus(unitId, statusId),
    onSuccess: (unit) => {
      updateUnitCaches(queryClient, (units) => sortUnits(units.map((existing) => (existing.id === unit.id ? unit : existing))));
      queryClient.invalidateQueries({ queryKey: unitsKey(false) });
    },
  });
};

export const useArchiveUnit = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (unitId: number) => {
      await archiveUnit(unitId);
      return unitId;
    },
    onSuccess: (unitId) => {
      queryClient.setQueryData<Unit[]>(unitsKey(false), (oldUnits) =>
        oldUnits ? oldUnits.filter((unit) => unit.id !== unitId) : oldUnits,
      );
      queryClient.setQueryData<Unit[]>(unitsKey(true), (oldUnits) =>
        oldUnits
          ? sortUnits(
              oldUnits.map((unit) =>
                unit.id === unitId
                  ? {
                      ...unit,
                      isActive: false,
                    }
                  : unit,
              ),
            )
          : oldUnits,
      );
      queryClient.invalidateQueries({ queryKey: unitsKey(false) });
    },
  });
};

export type CreateUnitVariables = CreateUnitPayload;
