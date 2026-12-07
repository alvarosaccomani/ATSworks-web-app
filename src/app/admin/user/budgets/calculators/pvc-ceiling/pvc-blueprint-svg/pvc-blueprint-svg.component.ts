import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  PvcCeilingCalculationResult,
  PvcCeilingMetadata,
  calculatePvcRoom
} from '../pvc-calculator.util';

interface SvgRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface SvgLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface SvgCircle {
  cx: number;
  cy: number;
}

@Component({
  selector: 'app-pvc-blueprint-svg',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pvc-blueprint-svg.component.html',
  styleUrl: './pvc-blueprint-svg.component.scss',
})
export class PvcBlueprintSvgComponent {
  @Input() public theme: 'dark' | 'light' = 'dark';
  @Input() public metadata: Partial<PvcCeilingMetadata> | null = null;
  @Input() public showMontantes = true;
  @Input() public showMaestras = true;

  public readonly svgW = 720;
  public readonly svgH = 440;
  private readonly pad = 62;

  public get patternId(): string {
    return this.theme === 'light' ? 'grid-bg-light' : 'grid-bg-dark';
  }

  public get cGrid(): string {
    return this.theme === 'light' ? '#e2e8f0' : '#1e293b';
  }
  public get cTablaFill(): string {
    return this.theme === 'light' ? 'rgba(2, 132, 199, 0.14)' : 'rgba(56, 189, 248, 0.16)';
  }
  public get cTablaStroke(): string {
    return this.theme === 'light' ? '#0284c7' : '#38bdf8';
  }
  public get cWasteFill(): string {
    return this.theme === 'light' ? 'rgba(225, 29, 72, 0.18)' : 'rgba(244, 63, 94, 0.25)';
  }
  public get cWasteStroke(): string {
    return this.theme === 'light' ? '#e11d48' : '#fb7185';
  }
  public get cMaestra(): string {
    return this.theme === 'light' ? '#be123c' : '#fb7185';
  }
  public get cMontante(): string {
    return this.theme === 'light' ? '#d97706' : '#fbbf24';
  }
  public get cSolape(): string {
    return this.theme === 'light' ? '#b45309' : '#fde047';
  }
  public get cWall(): string {
    return this.theme === 'light' ? '#0f172a' : '#f8fafc';
  }
  public get cDimLine(): string {
    return this.theme === 'light' ? '#475569' : '#94a3b8';
  }
  public get cDimText(): string {
    return this.theme === 'light' ? '#0f172a' : '#f8fafc';
  }

  public get calc(): PvcCeilingCalculationResult {
    return calculatePvcRoom(this.metadata);
  }

  public get geom(): {
    scale: number;
    roomW: number;
    roomH: number;
    startX: number;
    startY: number;
  } {
    const c = this.calc;
    const areaW = this.svgW - this.pad * 2;
    const areaH = this.svgH - this.pad * 2;
    const scale = Math.min(areaW / c.ancho, areaH / c.largo);
    const roomW = c.ancho * scale;
    const roomH = c.largo * scale;
    const startX = (this.svgW - roomW) / 2;
    const startY = (this.svgH - roomH) / 2;
    return { scale, roomW, roomH, startX, startY };
  }

  public get plankRects(): SvgRect[] {
    const c = this.calc;
    const g = this.geom;
    const rects: SvgRect[] = [];

    if (c.sentido === 'largo') {
      const tablaPxW = c.placaAncho * g.scale;
      for (let i = 0; i < c.filasDeTablas; i++) {
        const x = g.startX + i * tablaPxW;
        const w = Math.min(tablaPxW, g.startX + g.roomW - x);
        if (w > 0) {
          rects.push({ x, y: g.startY, width: w, height: g.roomH });
        }
      }
    } else {
      const tablaPxH = c.placaAncho * g.scale;
      for (let i = 0; i < c.filasDeTablas; i++) {
        const y = g.startY + i * tablaPxH;
        const h = Math.min(tablaPxH, g.startY + g.roomH - y);
        if (h > 0) {
          rects.push({ x: g.startX, y, width: g.roomW, height: h });
        }
      }
    }
    return rects;
  }

  public get wasteRects(): SvgRect[] {
    const c = this.calc;
    const g = this.geom;
    const rects: SvgRect[] = [];

    if (c.sentido === 'largo') {
      const tablaPxW = c.placaAncho * g.scale;
      const totalComercialH = c.tablasPorFila * c.largoComercial * g.scale;
      const wasteH = Math.max(0, totalComercialH - g.roomH);
      if (wasteH <= 1) return rects;

      for (let i = 0; i < c.filasDeTablas; i++) {
        const x = g.startX + i * tablaPxW;
        const w = Math.min(tablaPxW, g.startX + g.roomW - x);
        if (w > 0) {
          rects.push({
            x,
            y: g.startY + g.roomH,
            width: w,
            height: Math.min(wasteH, 34)
          });
        }
      }
    } else {
      const tablaPxH = c.placaAncho * g.scale;
      const totalComercialW = c.tablasPorFila * c.largoComercial * g.scale;
      const wasteW = Math.max(0, totalComercialW - g.roomW);
      if (wasteW <= 1) return rects;

      for (let i = 0; i < c.filasDeTablas; i++) {
        const y = g.startY + i * tablaPxH;
        const h = Math.min(tablaPxH, g.startY + g.roomH - y);
        if (h > 0) {
          rects.push({
            x: g.startX + g.roomW,
            y,
            width: Math.min(wasteW, 34),
            height: h
          });
        }
      }
    }
    return rects;
  }

  public get maestraLines(): SvgLine[] {
    const c = this.calc;
    const g = this.geom;
    const lines: SvgLine[] = [];

    for (let m = 1; m <= c.lineasVigasMaestras; m++) {
      const offsetM = m * 1.2;
      if (offsetM >= c.anchoACubrir) break;
      if (c.sentido === 'largo') {
        const x = g.startX + offsetM * g.scale;
        lines.push({ x1: x, y1: g.startY, x2: x, y2: g.startY + g.roomH });
      } else {
        const y = g.startY + offsetM * g.scale;
        lines.push({ x1: g.startX, y1: y, x2: g.startX + g.roomW, y2: y });
      }
    }
    return lines;
  }

  public get montanteLines(): SvgLine[] {
    const c = this.calc;
    const g = this.geom;
    const lines: SvgLine[] = [];

    for (let k = 0; k < c.lineasMontantes; k++) {
      const posM = Math.min(k * 0.6, c.largoTablaNecesario);
      if (c.sentido === 'largo') {
        const y = g.startY + posM * g.scale;
        lines.push({ x1: g.startX, y1: y, x2: g.startX + g.roomW, y2: y });
      } else {
        const x = g.startX + posM * g.scale;
        lines.push({ x1: x, y1: g.startY, x2: x, y2: g.startY + g.roomH });
      }
    }
    return lines;
  }

  public get overlapCircles(): SvgCircle[] {
    const c = this.calc;
    const g = this.geom;
    const circles: SvgCircle[] = [];

    for (let k = 0; k < c.lineasMontantes; k++) {
      const posM = Math.min(k * 0.6, c.largoTablaNecesario);
      if (c.sentido === 'largo') {
        if (c.ancho > 2.6) {
          const xSolape = g.startX + 2.6 * g.scale;
          if (xSolape < g.startX + g.roomW) {
            circles.push({ cx: xSolape, cy: g.startY + posM * g.scale });
          }
        }
      } else {
        if (c.largo > 2.6) {
          const ySolape = g.startY + 2.6 * g.scale;
          if (ySolape < g.startY + g.roomH) {
            circles.push({ cx: g.startX + posM * g.scale, cy: ySolape });
          }
        }
      }
    }
    return circles;
  }

  public fmt(value: number): string {
    return value.toFixed(2).replace('.', ',');
  }
}
