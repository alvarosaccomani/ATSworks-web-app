import { WorkInterface } from "./work.interface";

/**
 * @description Estructura de respuesta paginada devuelta por la API para consultas de órdenes de trabajo.
 */
export interface WorkResults {
  /** Índice del primer elemento de la página actual. */
  item: number;
  /** Cantidad de elementos solicitados por página. */
  itemOf: number;
  /** Cantidad total acumulada de registros existentes que coinciden con los filtros. */
  numElements: number;
  /** Cantidad total de páginas calculadas. */
  totalPages: number;
  /** Lista de órdenes de trabajo recuperadas para la página activa. */
  data: WorkInterface[];
}