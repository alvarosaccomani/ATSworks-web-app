import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  PVC_PLACA_OPTIONS,
  PvcCeilingCalculationResult,
  PvcCeilingMetadata,
  PvcPlacaOption,
  calculatePvcRoom,
  createDefaultPvcMetadata
} from '../pvc-calculator.util';

@Component({
  selector: 'app-pvc-calculator-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pvc-calculator-panel.component.html',
  styleUrl: './pvc-calculator-panel.component.scss',
})
export class PvcCalculatorPanelComponent {
  @Input() public metadata: Partial<PvcCeilingMetadata> | null = null;
  @Output() public metadataChange = new EventEmitter<PvcCeilingMetadata>();
  @Output() public calculate = new EventEmitter<PvcCeilingMetadata>();

  public readonly placaOptions: PvcPlacaOption[] = PVC_PLACA_OPTIONS;

  public get safeMeta(): PvcCeilingMetadata {
    return {
      ...createDefaultPvcMetadata(),
      ...(this.metadata || {}),
      schemaVersion: 1
    };
  }

  public get calc(): PvcCeilingCalculationResult {
    return calculatePvcRoom(this.safeMeta);
  }

  public updateField<K extends keyof PvcCeilingMetadata>(
    key: K,
    value: PvcCeilingMetadata[K]
  ): void {
    const updated: PvcCeilingMetadata = {
      ...this.safeMeta,
      [key]: value,
      schemaVersion: 1
    };
    this.metadataChange.emit(updated);
  }

  public onPlacaModeloChange(code: string): void {
    const found = this.placaOptions.find((opt) => opt.code === code);
    const updated: PvcCeilingMetadata = {
      ...this.safeMeta,
      placaModelo: code,
      placaAncho: found ? found.ancho : this.safeMeta.placaAncho,
      schemaVersion: 1
    };
    this.metadataChange.emit(updated);
  }

  public onCalculateClick(): void {
    this.calculate.emit(this.safeMeta);
  }

  public fmt(value: number): string {
    return value.toFixed(2).replace('.', ',');
  }
}
