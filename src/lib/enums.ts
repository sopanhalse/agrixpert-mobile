import type { Schemas } from './api';

// Option lists for pickers, in display order. Labels live in i18n under enums.<group>.<VALUE>.
// The `satisfies` checks make TypeScript fail if the API adds or renames a value.

type R = Schemas;

export const AREA_UNITS = ['ACRE', 'HECTARE', 'GUNTHA', 'BIGHA'] as const satisfies readonly R['FarmRequest']['areaUnit'][];
export const SOIL_TYPES = ['BLACK', 'RED', 'ALLUVIAL', 'LATERITE', 'SANDY', 'CLAY', 'LOAMY', 'OTHER'] as const satisfies readonly NonNullable<R['FarmRequest']['soilType']>[];
export const IRRIGATION_TYPES = ['DRIP', 'SPRINKLER', 'FLOOD', 'FURROW', 'RAINFED', 'OTHER'] as const satisfies readonly NonNullable<R['FarmRequest']['irrigationType']>[];
export const WATER_SOURCES = ['WELL', 'BOREWELL', 'CANAL', 'RIVER', 'POND', 'RAINWATER', 'OTHER'] as const satisfies readonly NonNullable<R['FarmRequest']['waterSource']>[];
export const TENURES = ['OWNED', 'LEASED', 'SHARECROPPED', 'OTHER'] as const satisfies readonly NonNullable<R['FarmRequest']['tenure']>[];
export const STAGES = ['LAND_PREPARATION', 'SOWING', 'GERMINATION', 'VEGETATIVE', 'FLOWERING', 'FRUITING', 'MATURITY', 'HARVESTED'] as const satisfies readonly R['CycleRequest']['stage'][];
export const ACTIVITY_TYPES = ['IRRIGATION', 'FERTILIZER', 'CROP_PROTECTION', 'OBSERVATION', 'HARVEST'] as const satisfies readonly R['ActivityRequest']['type'][];
export const YIELD_UNITS = ['KG', 'QUINTAL', 'TONNE'] as const satisfies readonly NonNullable<R['CloseCycleRequest']['yieldUnit']>[];

/** Icons for the activity timeline (Material Community Icons names, bundled with react-native-paper). */
export const ACTIVITY_ICONS: Record<(typeof ACTIVITY_TYPES)[number], string> = {
  IRRIGATION: 'water',
  FERTILIZER: 'sack',
  CROP_PROTECTION: 'shield-bug',
  OBSERVATION: 'eye',
  HARVEST: 'basket',
};
