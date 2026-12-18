import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { randomUUID } from 'expo-crypto';
import { call, type Schemas } from './api';
import { useSession } from './session';

export type Farm = Schemas['FarmResponse'];
export type FarmRequest = Schemas['FarmRequest'];
export type Cycle = Schemas['CycleResponse'];
export type CycleRequest = Schemas['CycleRequest'];
export type Activity = Schemas['ActivityResponse'];
export type Crop = Schemas['CropResponse'];
export type SoilReport = Schemas['SoilReportResponse'];
export type AreaUnit = FarmRequest['areaUnit'];

/** Query keys. Mutations invalidate by prefix, e.g. ['farms'] refreshes the list and every farm. */
export const keys = {
  farms: ['farms'] as const,
  farm: (id: string) => ['farms', id] as const,
  cycles: (farmId: string) => ['farms', farmId, 'cycles'] as const,
  soilReports: (farmId: string) => ['farms', farmId, 'soil-reports'] as const,
  cycle: (id: string) => ['cycles', id] as const,
  activities: (cycleId: string) => ['cycles', cycleId, 'activities'] as const,
  crops: ['crops'] as const,
  consents: ['consents'] as const,
};

/** Id for a new record, generated on the phone so a retried create cannot make a duplicate. */
export const newId = () => randomUUID();

function useLoggedIn() {
  return !!useSession((s) => s.accessToken);
}

export function useFarms() {
  return useQuery({ queryKey: keys.farms, queryFn: () => call((c) => c.GET('/api/v1/farms')), enabled: useLoggedIn() });
}

export function useFarm(farmId: string) {
  return useQuery({
    queryKey: keys.farm(farmId),
    queryFn: () => call((c) => c.GET('/api/v1/farms/{farmId}', { params: { path: { farmId } } })),
    enabled: useLoggedIn() && !!farmId,
  });
}

export function useCycles(farmId: string) {
  return useQuery({
    queryKey: keys.cycles(farmId),
    queryFn: () => call((c) => c.GET('/api/v1/farms/{farmId}/cycles', { params: { path: { farmId } } })),
    enabled: useLoggedIn() && !!farmId,
  });
}

export function useSoilReports(farmId: string) {
  return useQuery({
    queryKey: keys.soilReports(farmId),
    queryFn: () => call((c) => c.GET('/api/v1/farms/{farmId}/soil-reports', { params: { path: { farmId } } })),
    enabled: useLoggedIn() && !!farmId,
  });
}

export function useCycle(cycleId: string) {
  return useQuery({
    queryKey: keys.cycle(cycleId),
    queryFn: () => call((c) => c.GET('/api/v1/cycles/{cycleId}', { params: { path: { cycleId } } })),
    enabled: useLoggedIn() && !!cycleId,
  });
}

export function useActivities(cycleId: string) {
  return useQuery({
    queryKey: keys.activities(cycleId),
    queryFn: () => call((c) => c.GET('/api/v1/cycles/{cycleId}/activities', { params: { path: { cycleId } } })),
    enabled: useLoggedIn() && !!cycleId,
  });
}

export function useCrops() {
  return useQuery({
    queryKey: keys.crops,
    queryFn: () => call((c) => c.GET('/api/v1/crops')),
    enabled: useLoggedIn(),
    staleTime: 24 * 60 * 60 * 1000, // master data changes rarely
  });
}

export function useConsents() {
  return useQuery({
    queryKey: keys.consents,
    queryFn: () => call((c) => c.GET('/api/v1/consents')),
    enabled: useLoggedIn(),
  });
}

/** True if the farmer's latest LOCATION consent is a yes. */
export function useLocationAllowed(): boolean {
  const consents = useConsents();
  return consents.data?.some((c) => c.type === 'LOCATION' && c.granted) ?? false;
}

/** Crop name in the app language, falling back to English. */
export function useCropName() {
  const { i18n } = useTranslation();
  return (crop: Crop) => crop.names[i18n.language] ?? crop.names.en ?? crop.code;
}
