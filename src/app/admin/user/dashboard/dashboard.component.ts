import { Component, DestroyRef, OnInit, OnDestroy, HostListener, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { SessionService } from '../../../core/services/session.service';
import { SharedDataService } from '../../../core/services/shared-data.service';
import { MenuService } from '../../../core/services/menu.service';
import { DashboardsService } from '../../../core/services/dashboards.service';
import { SocketService } from '../../../core/services/socket.service';
import * as echarts from 'echarts';
import { Subscription } from 'rxjs';

/**
 * @description Componente del panel analítico principal y métricas operativas.
 * Renderiza gráficos interactivos de Apache ECharts (tendencias temporales y distribución por estados),
 * tarjetas de indicadores clave de rendimiento (KPIs), listado de actividades recientes y actualización
 * en tiempo real a través de WebSockets (`SocketService`) con soporte multiempresa (`SharedDataService`).
 */
@Component({
  selector: 'app-dashboard',
  imports: [
    RouterLink,
    HeaderComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit, OnDestroy {

  private readonly destroyRef = inject(DestroyRef);

  private cmp_uuid!: string;
  private company!: any;
  public menuItems: any;
  public recentActivity: any[] = [];
  public dynamicMetrics: any[] = [];
  public headerConfig: any = {
    title: "DASHBOARD",
    description: "Estadísticas.",
    icon: "fab fa-dashcube fa-fw"
  }

  private trendsChartInstance: echarts.ECharts | null = null;
  private statesChartInstance: echarts.ECharts | null = null;
  private socketSubs: Subscription[] = [];

  constructor(
    private _sessionService: SessionService,
    private _sharedDataService: SharedDataService,
    private _menuService: MenuService,
    private _dashboardsService: DashboardsService,
    private _socketService: SocketService
  ) { }

  ngOnInit(): void {
    this.company = this._sessionService.getCompany();
    this.loadDashboard();
    this.initSocketListeners();

    this._sharedDataService.selectedCompany$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((company) => {
      if (company) {
        this.company = company;
        this.loadDashboard();
        this.initSocketListeners(); // Re-init listeners with the new company uuid
      }
    });
  }

  ngOnDestroy(): void {
    this.socketSubs.forEach(sub => sub.unsubscribe());
    this.socketSubs = [];
    if (this.trendsChartInstance) {
      this.trendsChartInstance.dispose();
      this.trendsChartInstance = null;
    }
    if (this.statesChartInstance) {
      this.statesChartInstance.dispose();
      this.statesChartInstance = null;
    }
  }

  @HostListener('window:resize', ['$event'])
  onResize(): void {
    if (this.trendsChartInstance) {
      this.trendsChartInstance.resize();
    }
    if (this.statesChartInstance) {
      this.statesChartInstance.resize();
    }
  }

  private initSocketListeners(): void {
    // Clear old subscriptions if any
    this.socketSubs.forEach(sub => sub.unsubscribe());
    this.socketSubs = [];

    const eventsToListen = [
      'work_created', 'work_updated', 'work_deleted',
      'customer_created', 'customer_deleted',
      'user_created', 'user_deleted'
    ];

    eventsToListen.forEach(eventName => {
      const sub = this._socketService.listen(eventName).pipe(
        takeUntilDestroyed(this.destroyRef)
      ).subscribe({
        next: (payload) => {
          // If payload contains cmp_uuid and it doesn't match our current company, ignore it
          if (payload && payload.cmp_uuid && payload.cmp_uuid !== this.cmp_uuid) {
            return;
          }
          this.loadDashboard();
        },
        error: (err) => {
          console.error(`Socket listener error on event ${eventName}:`, err);
        }
      });
      this.socketSubs.push(sub);
    });
  }

  private loadDashboard(): void {
    if(this.company) {
      this.cmp_uuid = this.company.cmp_uuid;
      this._dashboardsService.getDashboards(this.cmp_uuid).subscribe(
        (response: any) => {
          if(response.success) {
            const dashboard = response.data;
            this._menuService.updateDashboardItems(dashboard, this.cmp_uuid).subscribe({
              next: (filteredItems: any[]) => {
                this.menuItems = filteredItems; // ← Recibe los items filtrados y actualizados
                this.loadAnalytics();
              },
              error: (error) => {
                console.error('Error filtering dashboard items:', error);
              }
            });
          }
        },
        error => {
          console.error('Error loading dashboard:', error);
        }
      )
    }
  }

  private loadAnalytics(): void {
    if (this.cmp_uuid) {
      this._dashboardsService.getDashboardAnalytics(this.cmp_uuid).subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.recentActivity = response.data.recentActivity || [];
            this.dynamicMetrics = response.data.dynamicMetrics || [];
            this.initCharts(response.data);
          }
        },
        error: (err) => {
          console.error('Error loading dashboard analytics:', err);
        }
      });
    }
  }

  private initCharts(data: any): void {
    const trendsEl = document.getElementById('trendsChart');
    const statesEl = document.getElementById('statesChart');

    if (trendsEl) {
      if (this.trendsChartInstance) {
        this.trendsChartInstance.dispose();
      }
      this.trendsChartInstance = echarts.init(trendsEl);
      
      const dates = data.workTrends.map((t: any) => t.date);
      const counts = data.workTrends.map((t: any) => t.count);

      const option = {
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'line' }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: dates,
          axisLine: { lineStyle: { color: '#aaa' } },
          axisLabel: { color: '#666' }
        },
        yAxis: {
          type: 'value',
          minInterval: 1,
          axisLine: { lineStyle: { color: '#aaa' } },
          axisLabel: { color: '#666' },
          splitLine: { lineStyle: { type: 'dashed', color: '#eee' } }
        },
        series: [{
          name: 'Trabajos Registrados',
          type: 'line',
          data: counts,
          smooth: true,
          showSymbol: true,
          symbolSize: 8,
          itemStyle: {
            color: '#00b4d8'
          },
          lineStyle: {
            width: 3,
            color: '#00b4d8'
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(0, 180, 216, 0.3)' },
              { offset: 1, color: 'rgba(0, 180, 216, 0)' }
            ])
          }
        }]
      };
      this.trendsChartInstance.setOption(option);
    }

    if (statesEl) {
      if (this.statesChartInstance) {
        this.statesChartInstance.dispose();
      }
      this.statesChartInstance = echarts.init(statesEl);

      const stateData = data.workStates.map((s: any) => ({
        name: s.name,
        value: s.value
      }));

      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c} ({d}%)'
        },
        legend: {
          bottom: '0%',
          left: 'center',
          textStyle: { color: '#666' }
        },
        series: [
          {
            name: 'Estados de Trabajo',
            type: 'pie',
            radius: ['45%', '70%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 6,
              borderColor: '#fff',
              borderWidth: 2
            },
            label: {
              show: false,
              position: 'center'
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 16,
                fontWeight: 'bold'
              }
            },
            labelLine: {
              show: false
            },
            data: stateData
          }
        ]
      };
      this.statesChartInstance.setOption(option);
    }
  }

  public getRelativeTime(dateStr: string | Date): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);

    if (diffSec < 60) {
      return 'Hace unos instantes';
    } else if (diffMin < 60) {
      return `Hace ${diffMin} min`;
    } else if (diffHr < 24) {
      return `Hace ${diffHr} hs`;
    } else if (diffDay === 1) {
      return 'Ayer';
    } else if (diffDay < 7) {
      return `Hace ${diffDay} días`;
    } else {
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      return `${dd}/${mm}/${yyyy}`;
    }
  }

  public getMetricLabel(code: string): string {
    switch (code) {
      case 'SUM': return 'Suma Total';
      case 'AVG': return 'Promedio';
      case 'COUNT': return 'Total Registros';
      case 'MIN': return 'Valor Mínimo';
      case 'MAX': return 'Valor Máximo';
      default: return code;
    }
  }

  public getMetricIcon(code: string): string {
    switch (code) {
      case 'SUM': return 'fas fa-calculator';
      case 'AVG': return 'fas fa-chart-bar';
      case 'COUNT': return 'fas fa-hashtag';
      case 'MIN': return 'fas fa-arrow-down';
      case 'MAX': return 'fas fa-arrow-up';
      default: return 'fas fa-chart-line';
    }
  }

  public getMetricColor(code: string): string {
    switch (code) {
      case 'SUM': return '#2ec4b6'; // Teal
      case 'AVG': return '#00b4d8'; // Blue
      case 'COUNT': return '#7209b7'; // Purple
      case 'MIN': return '#f77f00'; // Orange
      case 'MAX': return '#e63946'; // Red
      default: return '#6c757d';
    }
  }
}
