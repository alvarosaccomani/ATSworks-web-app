import { DataTypeInterface } from '../interfaces/data-type';
import { TypeWorkInterface } from '../interfaces/type-work/type-work.interface';
import { WorkStateInterface } from '../interfaces/work-state';

export type WorkStateKey = 'pending' | 'closed' | 'reprogram';
export type TypeWorkKey = 'fixed' | 'eventual';
export type DataTypeKey = 'boolean' | 'string' | 'integer' | 'float' | 'array';
export type UiSettingType = 'boolean' | 'select' | 'number' | 'color' | 'string';

/**
 * Legacy default UUIDs kept ONLY as safe fallbacks when API catalog lists
 * are unavailable (e.g. offline mode) or do not match a semantic name.
 */
export const LEGACY_WORK_STATE_UUIDS: Readonly<Record<'pending' | 'closed', string>> = {
  pending: 'bcaa7b3b-cdbf-4b02-8a91-78a67b5aa823',
  closed: '598d9ae5-c82a-4bc6-89b4-d166c99e80c7'
};

export const LEGACY_TYPE_WORK_UUIDS: Readonly<Record<TypeWorkKey, string>> = {
  fixed: '96c9c123-721d-4cd8-8d2a-f66c111dc3c1',
  eventual: '96c9c123-721d-4cd8-8d2a-f66c111dc3c2'
};

export const LEGACY_DATA_TYPE_UUIDS: Readonly<Record<DataTypeKey, string>> = {
  boolean: 'c41b4853-bb62-4889-8866-d77c99689f1f',
  string: '680fd25d-d138-408a-8929-693893c0e722',
  integer: 'a7e15110-814e-4a3c-a97e-a2a24248757b',
  float: '23e5b636-03a9-4601-99ef-393b0ce838b6',
  array: '2d17ccdf-4890-4c02-8f50-d6ce20f072bf'
};

const WORK_STATE_ALIASES: Readonly<Record<WorkStateKey, readonly string[]>> = {
  pending: ['pendiente', 'pending'],
  closed: ['cerrado', 'completado', 'finalizado', 'closed', 'completed', 'finished'],
  reprogram: ['a recuperar/reprogramar', 'reprogramar', 'recuperar', 'reprogram']
};

const TYPE_WORK_ALIASES: Readonly<Record<TypeWorkKey, readonly string[]>> = {
  fixed: ['cliente fijo', 'fijo', 'fixed', 'fixed_client', 'recurrente'],
  eventual: ['cliente eventual', 'eventual', 'eventual_client', 'ocasional']
};

const DATA_TYPE_ALIASES: Readonly<Record<DataTypeKey, readonly string[]>> = {
  boolean: ['boolean', 'bool', 'booleano', 'logico'],
  array: ['array', 'lista', 'list', 'select', 'arreglo', 'opciones'],
  float: ['float', 'decimal', 'double', 'flotante', 'real', 'moneda'],
  integer: ['integer', 'int', 'entero', 'numerico', 'numero'],
  string: ['string', 'texto', 'text', 'cadena', 'varchar']
};

/**
 * Priority order ensures more specific numeric types (`float`) are checked before
 * generic numeric aliases (`integer`, e.g. "numero") during token matching.
 */
const DATA_TYPE_CLASSIFICATION_ORDER: readonly DataTypeKey[] = [
  'boolean',
  'array',
  'float',
  'integer',
  'string'
];

export function normalizeCatalogKey(value: string | null | undefined): string {
  if (!value) {
    return '';
  }
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesExactAliases(normalizedValue: string, aliases: readonly string[]): boolean {
  if (!normalizedValue) {
    return false;
  }
  return aliases.includes(normalizedValue);
}

/**
 * Matches aliases on whole word/token boundaries so short tokens like `int`
 * never false-match inside unrelated words such as `point` or `interval`.
 */
function matchesAliasTokens(normalizedValue: string, aliases: readonly string[]): boolean {
  if (!normalizedValue) {
    return false;
  }

  const tokens = normalizedValue.split(/[^a-z0-9]+/).filter(Boolean);

  return aliases.some((alias) => {
    if (normalizedValue === alias) {
      return true;
    }

    if (/^[a-z0-9]+$/.test(alias)) {
      return tokens.includes(alias);
    }

    const pattern = new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(alias)}(?:$|[^a-z0-9])`);
    return pattern.test(normalizedValue);
  });
}

function findBySemanticAliases<T>(
  items: readonly T[] | null | undefined,
  aliases: readonly string[],
  extractTexts: (item: T) => Array<string | null | undefined>
): T | undefined {
  if (!Array.isArray(items) || items.length === 0) {
    return undefined;
  }

  // Pass 1: exact normalized match
  const exactMatch = items.find((item) =>
    extractTexts(item).some((text) => matchesExactAliases(normalizeCatalogKey(text), aliases))
  );
  if (exactMatch) {
    return exactMatch;
  }

  // Pass 2: whole-word / token match
  return items.find((item) =>
    extractTexts(item).some((text) => matchesAliasTokens(normalizeCatalogKey(text), aliases))
  );
}

function classifyDataTypeRecord(dataType: DataTypeInterface): DataTypeKey | null {
  const candidates = [
    normalizeCatalogKey(dataType.dtp_cod),
    normalizeCatalogKey(dataType.dtp_name)
  ].filter(Boolean);

  if (candidates.length === 0) {
    return null;
  }

  // Pass 1: exact normalized match across all groups
  for (const key of DATA_TYPE_CLASSIFICATION_ORDER) {
    if (candidates.some((c) => matchesExactAliases(c, DATA_TYPE_ALIASES[key]))) {
      return key;
    }
  }

  // Pass 2: token-boundary match in priority order (float before integer)
  for (const key of DATA_TYPE_CLASSIFICATION_ORDER) {
    if (candidates.some((c) => matchesAliasTokens(c, DATA_TYPE_ALIASES[key]))) {
      return key;
    }
  }

  return null;
}

export function resolveWorkStateUuid(
  workStates: readonly WorkStateInterface[] | null | undefined,
  key: WorkStateKey
): string {
  const matched = findBySemanticAliases(
    workStates,
    WORK_STATE_ALIASES[key],
    (state) => [state.wrks_name]
  );

  if (matched?.wrks_uuid) {
    return matched.wrks_uuid.trim();
  }

  if (key === 'pending') {
    return LEGACY_WORK_STATE_UUIDS.pending;
  }
  if (key === 'closed') {
    return LEGACY_WORK_STATE_UUIDS.closed;
  }
  return '';
}

export function isClosedWorkState(
  workStateName: string | null | undefined,
  workStateUuid?: string | null,
  workStates?: readonly WorkStateInterface[] | null
): boolean {
  if (matchesAliasTokens(normalizeCatalogKey(workStateName), WORK_STATE_ALIASES.closed)) {
    return true;
  }

  const trimmedUuid = workStateUuid?.trim();
  if (!trimmedUuid) {
    return false;
  }

  if (Array.isArray(workStates) && workStates.length > 0) {
    const matched = workStates.find((state) => state.wrks_uuid?.trim() === trimmedUuid);
    if (matched) {
      return matchesAliasTokens(normalizeCatalogKey(matched.wrks_name), WORK_STATE_ALIASES.closed);
    }
  }

  return trimmedUuid === LEGACY_WORK_STATE_UUIDS.closed;
}

export function resolveTypeWorkUuid(
  typeWorks: readonly TypeWorkInterface[] | null | undefined,
  key: TypeWorkKey
): string {
  const matched = findBySemanticAliases(
    typeWorks,
    TYPE_WORK_ALIASES[key],
    (typeWork) => [typeWork.twrk_name]
  );

  if (matched?.twrk_uuid) {
    return matched.twrk_uuid.trim();
  }

  return LEGACY_TYPE_WORK_UUIDS[key];
}

export function isEventualWork(
  work: {
    twrk_uuid?: string | null;
    adr_uuid?: string | null;
    adr?: { cus?: unknown } | null;
    wrk_customer?: string | null;
  } | null | undefined,
  typeWorks?: readonly TypeWorkInterface[] | null
): boolean {
  if (!work) {
    return false;
  }

  const trimmedTwrkUuid = work.twrk_uuid?.trim();
  if (trimmedTwrkUuid) {
    const resolvedEventualUuid = resolveTypeWorkUuid(typeWorks, 'eventual');
    if (trimmedTwrkUuid === resolvedEventualUuid || trimmedTwrkUuid === LEGACY_TYPE_WORK_UUIDS.eventual) {
      return true;
    }
  }

  if (!work.adr_uuid && !!work.wrk_customer) {
    return true;
  }

  return !work.adr?.cus && !!work.wrk_customer;
}

export function resolveDataTypeUuid(
  dataTypes: readonly DataTypeInterface[] | null | undefined,
  key: DataTypeKey
): string {
  if (Array.isArray(dataTypes) && dataTypes.length > 0) {
    // Pass 1: exact normalized match for the requested key
    const exactMatch = dataTypes.find((dt) => {
      const candidates = [normalizeCatalogKey(dt.dtp_cod), normalizeCatalogKey(dt.dtp_name)].filter(Boolean);
      return candidates.some((c) => matchesExactAliases(c, DATA_TYPE_ALIASES[key]));
    });
    if (exactMatch?.dtp_uuid) {
      return exactMatch.dtp_uuid.trim();
    }

    // Pass 2: canonical classification match (prevents e.g. "Número decimal" matching integer)
    const classifiedMatch = dataTypes.find((dt) => classifyDataTypeRecord(dt) === key);
    if (classifiedMatch?.dtp_uuid) {
      return classifiedMatch.dtp_uuid.trim();
    }
  }

  return LEGACY_DATA_TYPE_UUIDS[key];
}

function classifyDataTypeKey(
  dtpUuid: string | null | undefined,
  dataTypes?: readonly DataTypeInterface[] | null
): DataTypeKey | null {
  const trimmedUuid = dtpUuid?.trim();
  if (!trimmedUuid) {
    return null;
  }

  if (Array.isArray(dataTypes) && dataTypes.length > 0) {
    const matched = dataTypes.find((dt) => dt.dtp_uuid?.trim() === trimmedUuid);
    if (matched) {
      const classified = classifyDataTypeRecord(matched);
      if (classified) {
        return classified;
      }
    }
  }

  for (const key of DATA_TYPE_CLASSIFICATION_ORDER) {
    if (LEGACY_DATA_TYPE_UUIDS[key] === trimmedUuid) {
      return key;
    }
  }

  return null;
}

export function resolveUiSettingType(
  dtpUuid: string | null | undefined,
  settingKey: string,
  dataTypes?: readonly DataTypeInterface[] | null
): UiSettingType {
  const dataTypeKey = classifyDataTypeKey(dtpUuid, dataTypes);

  switch (dataTypeKey) {
    case 'boolean':
      return 'boolean';
    case 'array':
      return 'select';
    case 'integer':
    case 'float':
      return 'number';
    case 'string':
      return settingKey.toUpperCase().includes('COLOR') ? 'color' : 'string';
    default:
      return 'string';
  }
}

export function resolveDataTypeUuidForUiSetting(
  uiType: string | null | undefined,
  value: unknown,
  dataTypes?: readonly DataTypeInterface[] | null
): string {
  switch (uiType) {
    case 'boolean':
      return resolveDataTypeUuid(dataTypes, 'boolean');
    case 'select':
      return resolveDataTypeUuid(dataTypes, 'array');
    case 'number':
      return resolveDataTypeUuid(dataTypes, String(value ?? '').includes('.') ? 'float' : 'integer');
    case 'color':
    case 'string':
      return resolveDataTypeUuid(dataTypes, 'string');
    default:
      return (uiType || '').trim();
  }
}
