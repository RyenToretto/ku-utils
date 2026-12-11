import { Overlay, type OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
  type TemplateRef,
  untracked,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { filter, type Subscription } from 'rxjs';

import { SchoolResourceList } from './school-resource-list';

import type { SchoolResourceRow } from '@/modules/_example/schoolResource/_api';

const PANEL_WIDTH_PX = 720;
const MIN_PANEL_WIDTH_PX = 320;
const VIEW_MARGIN_PX = 8;
const GAP_PX = 6;
let pagerHostSeq = 0;

/**
 * 学校简易选择浮层：无 header；底栏重置左、关闭+确定右；分页移到重置旁。
 * 挂载：`@angular/cdk/overlay`（与 nz-modal 同层），对齐 kv3 Teleport / kr createPortal。
 *
 * 叠层：必须用 CDK Overlay，**禁止**把模板节点手工 `appendChild` 到 `document.body`
 * （Angular 销毁只摘宿主，迁走的节点不会被回收，会残留）。
 * pane 与 nz-modal / nz-drawer 同属 `.cdk-overlay-container`，后创建的 pane 自然叠在先创建的之上，
 * **不要**写死 z-index（如 5200）。
 */
@Component({
  selector: 'ka-dialog-popover-school-resource',
  imports: [NzButtonModule, SchoolResourceList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <ng-template #panelTpl>
      <div
        class="dialog-popover-school-resource"
        tabindex="-1"
        [style]="panelStyle()"
      >
        <div class="dialog-popover-school-resource-body">
          @if (listAlive()) {
            <ka-school-resource-list
              [enableSelector]="true"
              [inPopover]="true"
              [paginated]="paginated()"
              [popoverPagerTo]="'#' + pagerHostId"
              [isMultiple]="isMultiple()"
              [checkedRows]="opened()"
              [lockEnabledStatus]="lockEnabledStatus()"
              [defaultPageSize]="defaultPageSize()"
              (selectionChange)="onSelectionChange($event)"
              (loaded)="layoutPanel()"
            />
          }
        </div>

        <div class="dialog-popover-school-resource-foot">
          <div class="dialog-popover-school-resource-foot-left">
            <button
              nz-button
              nzSize="small"
              (click)="resetPanel()"
            >
              重置
            </button>
            <div
              class="dialog-popover-school-resource-pager"
              [id]="pagerHostId"
            ></div>
          </div>
          <div class="dialog-popover-school-resource-foot-right">
            <button
              nz-button
              nzSize="small"
              (click)="cancelled.emit()"
            >
              关闭
            </button>
            <button
              nz-button
              nzType="primary"
              nzSize="small"
              (click)="confirm()"
            >
              确定
            </button>
          </div>
        </div>
      </div>
    </ng-template>
  `,
})
export class DialogPopoverSchoolResource {
  readonly open = input(false);
  /** 浮层锚点（选择器根节点），按其 rect 定位 */
  readonly anchor = input<HTMLElement | null>(null);
  readonly isMultiple = input(false);
  readonly lockEnabledStatus = input(true);
  /** 打开时回显的已选行 */
  readonly checkedRows = input<SchoolResourceRow[]>([]);
  readonly defaultPageSize = input(20);
  readonly paginated = input(true);
  readonly cancelled = output<void>();
  readonly confirmed = output<SchoolResourceRow | SchoolResourceRow[] | undefined>();

  protected readonly pagerHostId = `school-popover-pager-${++pagerHostSeq}`;
  protected readonly panelStyle = signal<Record<string, string>>({ visibility: 'hidden' });
  protected readonly opened = signal<SchoolResourceRow[]>([]);
  protected readonly picked = signal<SchoolResourceRow[]>([]);
  /** 重置时先卸后挂，List 重建以恢复筛选与勾选（避免 @for track 触发 NG0956） */
  protected readonly listAlive = signal(true);

  private readonly panelTpl = viewChild.required<TemplateRef<unknown>>('panelTpl');
  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);
  private overlayRef: OverlayRef | null = null;
  private outsideSub: Subscription | null = null;
  private escapeSub: Subscription | null = null;

  constructor() {
    // 仅在打开瞬间快照已选，浮层内勾选不回写外部
    effect(() => {
      if (!this.open()) return;
      untracked(() => {
        this.opened.set(this.checkedRows());
        this.picked.set(this.checkedRows());
        this.listAlive.set(false);
        queueMicrotask(() => this.listAlive.set(true));
      });
    });

    effect((onCleanup) => {
      if (!this.open()) {
        this.disposeOverlay();
        return;
      }
      this.ensureOverlay();
      this.layoutPanel();
      const onLayout = () => this.layoutPanel();
      window.addEventListener('scroll', onLayout, true);
      window.addEventListener('resize', onLayout);
      onCleanup(() => {
        window.removeEventListener('scroll', onLayout, true);
        window.removeEventListener('resize', onLayout);
      });
    });

    this.destroyRef.onDestroy(() => this.disposeOverlay());
  }

  protected layoutPanel() {
    const anchor = this.anchor();
    const pane = this.overlayRef?.overlayElement;
    if (!anchor || !pane) return;
    const panelEl = pane.querySelector('.dialog-popover-school-resource') as HTMLElement | null;
    const rect = anchor.getBoundingClientRect();
    const width = Math.min(
      Math.max(Math.max(rect.width, PANEL_WIDTH_PX), MIN_PANEL_WIDTH_PX),
      window.innerWidth - VIEW_MARGIN_PX * 2,
    );
    const left = Math.min(
      Math.max(VIEW_MARGIN_PX, rect.left),
      window.innerWidth - VIEW_MARGIN_PX - width,
    );
    const panelHeight = panelEl?.offsetHeight || 480;
    const spaceBelow = window.innerHeight - rect.bottom - GAP_PX - VIEW_MARGIN_PX;
    const spaceAbove = rect.top - GAP_PX - VIEW_MARGIN_PX;
    const placeAbove = spaceBelow < Math.min(panelHeight, 360) && spaceAbove > spaceBelow;
    let top = placeAbove
      ? rect.top - GAP_PX - Math.min(panelHeight, spaceAbove)
      : rect.bottom + GAP_PX;
    top = Math.min(
      Math.max(VIEW_MARGIN_PX, top),
      window.innerHeight - VIEW_MARGIN_PX - Math.min(panelHeight, 240),
    );
    const maxHeight = placeAbove
      ? Math.max(240, spaceAbove)
      : Math.max(240, window.innerHeight - top - VIEW_MARGIN_PX);
    this.panelStyle.set({
      position: 'fixed',
      top: `${Math.round(top)}px`,
      left: `${Math.round(left)}px`,
      width: `${Math.round(width)}px`,
      maxHeight: `${Math.round(maxHeight)}px`,
      visibility: 'visible',
    });
  }

  protected onSelectionChange(value: SchoolResourceRow | SchoolResourceRow[] | undefined) {
    const list = Array.isArray(value) ? value : value ? [value] : [];
    this.picked.set(this.isMultiple() ? list : list.slice(0, 1));
  }

  protected resetPanel() {
    this.picked.set(this.opened());
    this.listAlive.set(false);
    queueMicrotask(() => this.listAlive.set(true));
  }

  protected confirm() {
    const picked = this.picked();
    this.confirmed.emit(this.isMultiple() ? picked : picked[0]);
  }

  private ensureOverlay() {
    if (this.overlayRef) return;
    const overlayRef = this.overlay.create({
      positionStrategy: this.overlay.position().global(),
      hasBackdrop: false,
      scrollStrategy: this.overlay.scrollStrategies.noop(),
      panelClass: 'dialog-popover-school-resource-pane',
    });
    // pane 与 nz-modal 同属 cdk-overlay-container，后创建的 pane 自然叠在 modal 之上，无需写 z-index
    overlayRef.attach(new TemplatePortal(this.panelTpl(), this.viewContainerRef));
    // Esc 只关本浮层：stopPropagation 避免同时关掉外层 nz-modal
    this.escapeSub?.unsubscribe();
    this.escapeSub = overlayRef
      .keydownEvents()
      .pipe(filter((event) => event.key === 'Escape'))
      .subscribe((event) => {
        event.preventDefault();
        event.stopPropagation();
        this.cancelled.emit();
      });
    this.outsideSub?.unsubscribe();
    this.outsideSub = overlayRef
      .outsidePointerEvents()
      .pipe(
        filter((event) => {
          const target = event.target as HTMLElement | null;
          if (!target) return false;
          if (this.anchor()?.contains(target)) return false;
          // 仅放过浮层内筛选项的下拉/日期层
          if (
            target.closest('.ant-select-dropdown, .ant-picker-dropdown, .ant-popover, .ant-message')
          ) {
            return false;
          }
          return true;
        }),
      )
      .subscribe(() => this.cancelled.emit());
    this.overlayRef = overlayRef;
    Promise.resolve().then(() => {
      const el = overlayRef.overlayElement.querySelector(
        '.dialog-popover-school-resource',
      ) as HTMLElement | null;
      el?.focus();
      this.layoutPanel();
    });
  }

  private disposeOverlay() {
    this.outsideSub?.unsubscribe();
    this.outsideSub = null;
    this.escapeSub?.unsubscribe();
    this.escapeSub = null;
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.panelStyle.set({ visibility: 'hidden' });
  }
}
