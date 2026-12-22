import {
  BudgetCatalogItem,
  BudgetItem,
  BudgetMetadata
} from '../../../../../core/interfaces/budget';
import {
  calculateBudgetItemSubtotal,
  roundCents
} from '../../../../../core/utils/budget-math.util';

export type PvcPlacaAncho = 0.25 | 0.20;
export type PvcPlacaLargo = 'auto' | '4' | '5' | '6';
export type PvcSentido = 'largo' | 'ancho';
export type PvcModoInstalacion = 'm2_neto' | 'm2_cobrado' | 'fijo';
export type PvcPerfilColor = 'blanco' | 'color';

export type PvcCatalogRoleKey =
  | 'perfil_j_blanco'
  | 'perfil_j_color'
  | 'montante'
  | 'solera'
  | 'fijaciones'
  | 't1_aguja'
  | 't1_mecha'
  | 't2_aguja'
  | 'mano_obra_m2';

export type PvcCatalogRoleMapping = Partial<Record<PvcCatalogRoleKey, string>>;

export const PVC_CATALOG_ROLES: Array<{ key: PvcCatalogRoleKey; label: string }> = [
  { key: 'perfil_j_blanco', label: 'Perfil J / Moldura (Blanco)' },
  { key: 'perfil_j_color', label: 'Perfil J / Moldura (Color)' },
  { key: 'montante', label: 'Montante' },
  { key: 'solera', label: 'Solera' },
  { key: 'fijaciones', label: 'Fijaciones' },
  { key: 't1_aguja', label: 'Tornillo T1 Aguja' },
  { key: 't1_mecha', label: 'Tornillo T1 Mecha' },
  { key: 't2_aguja', label: 'Tornillo T2 Aguja' },
  { key: 'mano_obra_m2', label: 'Mano de obra (m²)' }
];

const PVC_ROLE_FALLBACKS: Record<
  PvcCatalogRoleKey,
  { codes: string[]; keywords: string[] }
> = {
  perfil_j_blanco: {
    codes: ['perfil_j_blanco', 'perfil_j', 'moldura'],
    keywords: ['perfil j', 'moldura']
  },
  perfil_j_color: {
    codes: ['perfil_j_color', 'perfil_j'],
    keywords: ['perfil j', 'moldura']
  },
  montante: { codes: ['montante'], keywords: ['montante'] },
  solera: { codes: ['solera'], keywords: ['solera'] },
  fijaciones: { codes: ['fijaciones'], keywords: ['fijacion', 'tarugo'] },
  t1_aguja: { codes: ['t1_aguja'], keywords: ['t1 aguja', 't1 punta aguja'] },
  t1_mecha: { codes: ['t1_mecha'], keywords: ['t1 mecha', 't1 punta mecha'] },
  t2_aguja: { codes: ['t2_aguja'], keywords: ['t2 aguja', 't2 punta aguja'] },
  mano_obra_m2: {
    codes: ['mano_obra_m2', 'instalacion_pvc'],
    keywords: ['mano de obra', 'instalación', 'instalacion']
  }
};

export function autoDetectPvcRoleMapping(
  catalogItems: BudgetCatalogItem[],
  existingMapping?: PvcCatalogRoleMapping
): PvcCatalogRoleMapping {
  const result: PvcCatalogRoleMapping = { ...(existingMapping || {}) };
  for (const role of PVC_CATALOG_ROLES) {
    if (!result[role.key]) {
      const fallback = PVC_ROLE_FALLBACKS[role.key];
      const match = findCatalogMatch(catalogItems, fallback.codes, fallback.keywords);
      if (match?.bcat_uuid) {
        result[role.key] = match.bcat_uuid;
      }
    }
  }
  return result;
}

export interface PvcPlacaOption {
  code: string;
  label: string;
  ancho: PvcPlacaAncho;
  defaultPrice: number;
}

export const PVC_PLACA_OPTIONS: PvcPlacaOption[] = [
  { code: 'pvc_8_250_gris_perlado', label: 'PVC Gris Perlado 8mm (25 cm)', ancho: 0.25, defaultPrice: 13450 },
  { code: 'pvc_8_250_blanco', label: 'PVC Blanco 8mm (25 cm)', ancho: 0.25, defaultPrice: 9100 },
  { code: 'pvc_8_250_haya', label: 'PVC Haya 8mm (25 cm)', ancho: 0.25, defaultPrice: 13450 },
  { code: 'pvc_8_250_cedro', label: 'PVC Cedro 8mm (25 cm)', ancho: 0.25, defaultPrice: 13450 },
  { code: 'pvc_8_250_negro', label: 'PVC Negro 8mm (25 cm)', ancho: 0.25, defaultPrice: 9583 },
  { code: 'pvc_10_200_blanco', label: 'PVC Blanco 10mm (20 cm)', ancho: 0.20, defaultPrice: 9556 },
  { code: 'pvc_10_200_mont_blanc', label: 'PVC Mont Blanc 10mm (20 cm)', ancho: 0.20, defaultPrice: 14283 },
  { code: 'pvc_10_200_cerejeira', label: 'PVC Cerejeira 10mm (20 cm)', ancho: 0.20, defaultPrice: 14283 },
  { code: 'pvc_7_200_blanco', label: 'PVC Blanco 7mm (20 cm)', ancho: 0.20, defaultPrice: 7100 },
];

export function getDynamicPvcPlacaOptions(
  catalogItems: BudgetCatalogItem[]
): PvcPlacaOption[] {
  const matching = (catalogItems || []).filter(
    (item) =>
      item.bcat_active !== false &&
      item.bcat_category === 'MATERIAL' &&
      (item.bcat_unit || '').toLowerCase() === 'm2' &&
      (item.bcat_calculatorkey === 'pvc_ceiling' ||
        (item.bcat_cod || '').toLowerCase().startsWith('pvc_') ||
        (item.bcat_name || '').toLowerCase().includes('pvc'))
  );

  if (matching.length > 0) {
    return matching.map((item) => {
      const text = `${item.bcat_name} ${item.bcat_detail || ''} ${item.bcat_cod || ''}`;
      const ancho: PvcPlacaAncho = /\b(20\s*cm|200\s*mm)\b|_200_/i.test(text)
        ? 0.20
        : 0.25;

      return {
        code: item.bcat_cod?.trim() || item.bcat_uuid || '',
        label: item.bcat_name,
        ancho,
        defaultPrice: Number(item.bcat_unitprice) || 0,
      };
    });
  }

  return PVC_PLACA_OPTIONS.map((opt) => ({ ...opt, defaultPrice: 0 }));
}

export interface PvcCeilingMetadata extends BudgetMetadata {
  schemaVersion: 1;
  ancho: number;
  largo: number;
  placaModelo?: string;
  placaAncho: PvcPlacaAncho;
  placaLargo: PvcPlacaLargo;
  perfilColor?: PvcPerfilColor;
  sentido: PvcSentido;
  incluirInstalacion: boolean;
  modoInstalacion: PvcModoInstalacion;
  precioInstalacion?: number;
}

export interface PvcCeilingCalculationResult {
  ancho: number;
  largo: number;
  placaAncho: PvcPlacaAncho;
  largoComercial: 4 | 5 | 6;
  sentido: PvcSentido;
  largoTablaNecesario: number;
  anchoACubrir: number;
  tablasPorFila: number;
  filasDeTablas: number;
  cantidadTablas: number;
  desperdicioPorFilaM: number;
  superficieNeta: number;
  superficieCobrada: number;
  perimetro: number;
  perfilesJ: number;
  solerasPerimetro: number;
  lineasMontantes: number;
  montantesPorLinea: number;
  totalMontantes: number;
  lineasVigasMaestras: number;
  solerasPorMaestra: number;
  totalSolerasMaestras: number;
  totalSolerasObra: number;
  fijaciones: number;
  tornillosT1Aguja: number;
  tornillosT1Mecha: number;
  tornillosT2Aguja: number;
  tipoCobroPlaca: string;
  billingFactor: number;
}

export function createDefaultPvcMetadata(): PvcCeilingMetadata {
  return {
    schemaVersion: 1,
    ancho: 4.10,
    largo: 5.60,
    placaModelo: 'pvc_8_250_gris_perlado',
    placaAncho: 0.25,
    placaLargo: 'auto',
    perfilColor: 'blanco',
    sentido: 'largo',
    incluirInstalacion: false,
    modoInstalacion: 'm2_neto',
    precioInstalacion: undefined
  };
}

export function calculatePvcRoom(
  rawMetadata?: Partial<PvcCeilingMetadata> | null
): PvcCeilingCalculationResult {
  const ancho = Math.max(0.5, Number(rawMetadata?.ancho) || 4.10);
  const largo = Math.max(0.5, Number(rawMetadata?.largo) || 5.60);
  const placaAncho: PvcPlacaAncho = Number(rawMetadata?.placaAncho) === 0.20 ? 0.20 : 0.25;
  const placaLargoSel: PvcPlacaLargo = rawMetadata?.placaLargo || 'auto';
  const sentido: PvcSentido = rawMetadata?.sentido === 'ancho' ? 'ancho' : 'largo';

  const largoTablaNecesario = sentido === 'largo' ? largo : ancho;
  const anchoACubrir = sentido === 'largo' ? ancho : largo;

  let largoComercial: 4 | 5 | 6 = 6;
  if (placaLargoSel === 'auto') {
    if (largoTablaNecesario <= 4.0) largoComercial = 4;
    else if (largoTablaNecesario <= 5.0) largoComercial = 5;
    else largoComercial = 6;
  } else {
    const parsed = parseInt(placaLargoSel, 10);
    largoComercial = parsed === 4 || parsed === 5 ? parsed : 6;
  }

  const tablasPorFila = Math.ceil(largoTablaNecesario / largoComercial);
  const filasDeTablas = Math.ceil(anchoACubrir / placaAncho);
  const cantidadTablas = filasDeTablas * tablasPorFila;

  const desperdicioPorFilaM = roundCents(tablasPorFila * largoComercial - largoTablaNecesario);
  const superficieNeta = roundCents(ancho * largo);
  const superficieCobrada = roundCents(cantidadTablas * largoComercial * placaAncho);

  const perimetro = roundCents(2 * (ancho + largo));
  const perfilesJ = Math.ceil(perimetro / 6.0);
  const solerasPerimetro = Math.ceil(perimetro / 2.60);

  const lineasMontantes = Math.max(2, Math.ceil(largoTablaNecesario / 0.60) + 1);
  const montantesPorLinea =
    anchoACubrir <= 2.60 ? 1 : Math.ceil((anchoACubrir - 0.30) / (2.60 - 0.30));
  const totalMontantes = lineasMontantes * montantesPorLinea;

  const lineasVigasMaestras = Math.max(1, Math.floor(anchoACubrir / 1.20));
  const solerasPorMaestra =
    largoTablaNecesario <= 2.60 ? 1 : Math.ceil((largoTablaNecesario - 0.35) / (2.60 - 0.35));
  const totalSolerasMaestras = lineasVigasMaestras * solerasPorMaestra;

  const totalSolerasObra = solerasPerimetro + totalSolerasMaestras;

  const fijaciones = Math.ceil(perimetro / 0.50 / 100) * 100;
  const tornillosT1Aguja = Math.ceil((cantidadTablas * lineasMontantes * 1.2) / 100) * 100;
  const tornillosT1Mecha = Math.ceil(((totalMontantes + totalSolerasObra) * 4) / 100) * 100;
  const tornillosT2Aguja = Math.ceil((cantidadTablas * 2) / 100) * 100;

  const tipoCobroPlaca = `m2_${largoComercial}_${placaAncho === 0.20 ? '20' : '25'}`;
  const billingFactor = roundCents(largoComercial * placaAncho);

  return {
    ancho,
    largo,
    placaAncho,
    largoComercial,
    sentido,
    largoTablaNecesario,
    anchoACubrir,
    tablasPorFila,
    filasDeTablas,
    cantidadTablas,
    desperdicioPorFilaM,
    superficieNeta,
    superficieCobrada,
    perimetro,
    perfilesJ,
    solerasPerimetro,
    lineasMontantes,
    montantesPorLinea,
    totalMontantes,
    lineasVigasMaestras,
    solerasPorMaestra,
    totalSolerasMaestras,
    totalSolerasObra,
    fijaciones,
    tornillosT1Aguja,
    tornillosT1Mecha,
    tornillosT2Aguja,
    tipoCobroPlaca,
    billingFactor
  };
}

function findCatalogMatch(
  catalogItems: BudgetCatalogItem[],
  codes: string[],
  keywords: string[]
): BudgetCatalogItem | undefined {
  const byCode = catalogItems.find((c) =>
    codes.includes((c.bcat_cod || '').toLowerCase().trim())
  );
  if (byCode) {
    return byCode;
  }
  return catalogItems.find((c) => {
    const name = (c.bcat_name || '').toLowerCase();
    return keywords.some((kw) => name.includes(kw));
  });
}

function fmtDim(value: number): string {
  return value.toFixed(2).replace('.', ',');
}

function findCatalogByRole(
  catalogItems: BudgetCatalogItem[],
  role: PvcCatalogRoleKey,
  roleMapping: PvcCatalogRoleMapping | undefined,
  fallbackCodes: string[],
  fallbackKeywords: string[]
): BudgetCatalogItem | undefined {
  const mappedUuid = roleMapping?.[role];
  if (mappedUuid) {
    const mapped = catalogItems.find((c) => c.bcat_uuid === mappedUuid);
    if (mapped) {
      return mapped;
    }
  }
  return findCatalogMatch(catalogItems, fallbackCodes, fallbackKeywords);
}

function resolvePvcCatalogMatches(
  metadata: PvcCeilingMetadata,
  catalogItems: BudgetCatalogItem[],
  roleMapping?: PvcCatalogRoleMapping
) {
  const dynamicOptions = getDynamicPvcPlacaOptions(catalogItems);
  const selectedPlaca =
    dynamicOptions.find((opt) => opt.code === metadata.placaModelo) ||
    dynamicOptions[0];
  const perfilColor: PvcPerfilColor =
    metadata.perfilColor === 'color' ? 'color' : 'blanco';

  const pvcCatalog =
    catalogItems.find(
      (c) =>
        (c.bcat_cod && c.bcat_cod.trim() === selectedPlaca.code) ||
        c.bcat_uuid === selectedPlaca.code
    ) ||
    findCatalogMatch(
      catalogItems,
      [selectedPlaca.code, 'pvc_placa'],
      ['pvc', 'placa pvc', 'tablilla']
    );

  return {
    selectedPlaca,
    perfilColor,
    pvcCatalog,
    perfilJCatalog: findCatalogByRole(
      catalogItems,
      perfilColor === 'color' ? 'perfil_j_color' : 'perfil_j_blanco',
      roleMapping,
      perfilColor === 'color'
        ? ['perfil_j_color', 'perfil_j']
        : ['perfil_j_blanco', 'perfil_j', 'moldura'],
      ['perfil j', 'moldura']
    ),
    montanteCatalog: findCatalogByRole(catalogItems, 'montante', roleMapping, ['montante'], ['montante']),
    soleraCatalog: findCatalogByRole(catalogItems, 'solera', roleMapping, ['solera'], ['solera']),
    fijacionesCatalog: findCatalogByRole(catalogItems, 'fijaciones', roleMapping, ['fijaciones'], ['fijacion', 'tarugo']),
    t1AgujaCatalog: findCatalogByRole(catalogItems, 't1_aguja', roleMapping, ['t1_aguja'], ['t1 aguja', 't1 punta aguja']),
    t1MechaCatalog: findCatalogByRole(catalogItems, 't1_mecha', roleMapping, ['t1_mecha'], ['t1 mecha', 't1 punta mecha']),
    t2AgujaCatalog: findCatalogByRole(catalogItems, 't2_aguja', roleMapping, ['t2_aguja'], ['t2 aguja', 't2 punta aguja']),
    laborCatalog: findCatalogByRole(
      catalogItems,
      'mano_obra_m2',
      roleMapping,
      ['mano_obra_m2', 'instalacion_pvc'],
      ['mano de obra', 'instalación', 'instalacion']
    )
  };
}

export function getMissingPvcCatalogItems(
  metadata: PvcCeilingMetadata,
  catalogItems: BudgetCatalogItem[],
  roleMapping?: PvcCatalogRoleMapping
): string[] {
  const matches = resolvePvcCatalogMatches(metadata, catalogItems, roleMapping);
  const missing: string[] = [];

  if (!matches.pvcCatalog) missing.push(matches.selectedPlaca.label);
  if (!matches.perfilJCatalog) {
    missing.push(
      matches.perfilColor === 'color'
        ? 'Perfil J / Moldura (Color)'
        : 'Perfil J / Moldura (Blanco)'
    );
  }
  if (!matches.montanteCatalog) missing.push('Montante');
  if (!matches.soleraCatalog) missing.push('Solera');
  if (!matches.fijacionesCatalog) missing.push('Fijaciones');
  if (!matches.t1AgujaCatalog) missing.push('Tornillo T1 Aguja');
  if (!matches.t1MechaCatalog) missing.push('Tornillo T1 Mecha');
  if (!matches.t2AgujaCatalog) missing.push('Tornillo T2 Aguja');

  const hasManualLaborOverride =
    metadata.precioInstalacion !== undefined &&
    metadata.precioInstalacion !== null &&
    Number(metadata.precioInstalacion) > 0;
  if (metadata.incluirInstalacion && !hasManualLaborOverride && !matches.laborCatalog) {
    missing.push('Mano de obra');
  }

  return missing;
}

export function buildPvcBudgetItems(
  metadata: PvcCeilingMetadata,
  catalogItems: BudgetCatalogItem[],
  roleMapping?: PvcCatalogRoleMapping
): BudgetItem[] {
  const calc = calculatePvcRoom(metadata);
  const {
    selectedPlaca,
    perfilColor,
    pvcCatalog,
    perfilJCatalog,
    montanteCatalog,
    soleraCatalog,
    fijacionesCatalog,
    t1AgujaCatalog,
    t1MechaCatalog,
    t2AgujaCatalog,
    laborCatalog
  } = resolvePvcCatalogMatches(metadata, catalogItems, roleMapping);

  const rawItems: Omit<BudgetItem, 'budi_subtotal' | 'budi_order'>[] = [
    {
      bcat_uuid: pvcCatalog?.bcat_uuid || null,
      budi_name: `${selectedPlaca.label} · ${calc.largoComercial}m`,
      budi_detail: `${fmtDim(calc.ancho)} × ${fmtDim(calc.largo)} m (${calc.cantidadTablas} tablas)`,
      budi_category: 'MATERIAL',
      budi_quantity: calc.cantidadTablas,
      budi_unit: 'tabla',
      budi_billingfactor: calc.billingFactor,
      budi_unitprice: Number(pvcCatalog?.bcat_unitprice) || 0,
      budi_costprice: Number(pvcCatalog?.bcat_costprice) || 0,
      budi_highlight: 'none'
    },
    {
      bcat_uuid: perfilJCatalog?.bcat_uuid || null,
      budi_name: perfilColor === 'color' ? 'Perfil J / Moldura (Color)' : 'Perfil J / Moldura (Blanco)',
      budi_detail: `6 mts (Perímetro ${fmtDim(calc.perimetro)} m)`,
      budi_category: 'MATERIAL',
      budi_quantity: calc.perfilesJ,
      budi_unit: 'unidad',
      budi_billingfactor: 1,
      budi_unitprice: Number(perfilJCatalog?.bcat_unitprice) || 0,
      budi_costprice: Number(perfilJCatalog?.bcat_costprice) || 0,
      budi_highlight: 'rose'
    },
    {
      bcat_uuid: montanteCatalog?.bcat_uuid || null,
      budi_name: 'Montante',
      budi_detail: '35 mm × 2,6 mts (c/ 60cm, solape 30cm)',
      budi_category: 'MATERIAL',
      budi_quantity: calc.totalMontantes,
      budi_unit: 'unidad',
      budi_billingfactor: 1,
      budi_unitprice: Number(montanteCatalog?.bcat_unitprice) || 0,
      budi_costprice: Number(montanteCatalog?.bcat_costprice) || 0,
      budi_highlight: 'amber'
    },
    {
      bcat_uuid: soleraCatalog?.bcat_uuid || null,
      budi_name: 'Solera (Perímetro + Maestras)',
      budi_detail: `35 mm × 2,6 mts (${calc.solerasPerimetro} perím. + ${calc.totalSolerasMaestras} maestras)`,
      budi_category: 'MATERIAL',
      budi_quantity: calc.totalSolerasObra,
      budi_unit: 'unidad',
      budi_billingfactor: 1,
      budi_unitprice: Number(soleraCatalog?.bcat_unitprice) || 0,
      budi_costprice: Number(soleraCatalog?.bcat_costprice) || 0,
      budi_highlight: 'none'
    },
    {
      bcat_uuid: fijacionesCatalog?.bcat_uuid || null,
      budi_name: 'Fijaciones',
      budi_detail: 'Del 8 (Pack × 100)',
      budi_category: 'MATERIAL',
      budi_quantity: Math.max(100, calc.fijaciones),
      budi_unit: 'pack_100',
      budi_billingfactor: 0.01,
      budi_unitprice: Number(fijacionesCatalog?.bcat_unitprice) || 0,
      budi_costprice: Number(fijacionesCatalog?.bcat_costprice) || 0,
      budi_highlight: 'none'
    },
    {
      bcat_uuid: t1AgujaCatalog?.bcat_uuid || null,
      budi_name: 'Tornillo T1',
      budi_detail: 'Punta aguja (Pack × 100)',
      budi_category: 'MATERIAL',
      budi_quantity: Math.max(100, calc.tornillosT1Aguja),
      budi_unit: 'pack_100',
      budi_billingfactor: 0.01,
      budi_unitprice: Number(t1AgujaCatalog?.bcat_unitprice) || 0,
      budi_costprice: Number(t1AgujaCatalog?.bcat_costprice) || 0,
      budi_highlight: 'none'
    },
    {
      bcat_uuid: t1MechaCatalog?.bcat_uuid || null,
      budi_name: 'Tornillo T1',
      budi_detail: 'Punta mecha (Pack × 100)',
      budi_category: 'MATERIAL',
      budi_quantity: Math.max(100, calc.tornillosT1Mecha),
      budi_unit: 'pack_100',
      budi_billingfactor: 0.01,
      budi_unitprice: Number(t1MechaCatalog?.bcat_unitprice) || 0,
      budi_costprice: Number(t1MechaCatalog?.bcat_costprice) || 0,
      budi_highlight: 'none'
    },
    {
      bcat_uuid: t2AgujaCatalog?.bcat_uuid || null,
      budi_name: 'Tornillo T2',
      budi_detail: 'Punta aguja (Pack × 100)',
      budi_category: 'MATERIAL',
      budi_quantity: Math.max(100, calc.tornillosT2Aguja),
      budi_unit: 'pack_100',
      budi_billingfactor: 0.01,
      budi_unitprice: Number(t2AgujaCatalog?.bcat_unitprice) || 0,
      budi_costprice: Number(t2AgujaCatalog?.bcat_costprice) || 0,
      budi_highlight: 'none'
    }
  ];

  if (metadata.incluirInstalacion) {
    const mode = metadata.modoInstalacion || 'm2_neto';
    const qty =
      mode === 'm2_cobrado'
        ? calc.superficieCobrada
        : mode === 'fijo'
          ? 1
          : calc.superficieNeta;
    const unit = mode === 'fijo' ? 'global' : 'm²';
    const detail =
      mode === 'm2_cobrado'
        ? `Cálculo sobre superficie cobrada (${fmtDim(calc.superficieCobrada)} m²)`
        : mode === 'fijo'
          ? 'Precio fijo por instalación completa'
          : `Cálculo sobre superficie neta (${fmtDim(calc.superficieNeta)} m²)`;

    rawItems.push({
      bcat_uuid: laborCatalog?.bcat_uuid || null,
      budi_name: 'Instalación / Mano de obra',
      budi_detail: detail,
      budi_category: 'LABOR',
      budi_quantity: qty,
      budi_unit: unit,
      budi_billingfactor: 1,
      budi_unitprice:
        Number(metadata.precioInstalacion) ||
        Number(laborCatalog?.bcat_unitprice) ||
        0,
      budi_costprice: Number(laborCatalog?.bcat_costprice) || 0,
      budi_highlight: 'none'
    });
  }

  return rawItems.map((item, idx) => ({
    ...item,
    budi_order: idx + 1,
    budi_subtotal: calculateBudgetItemSubtotal(
      item.budi_quantity,
      item.budi_billingfactor,
      item.budi_unitprice
    )
  }));
}
