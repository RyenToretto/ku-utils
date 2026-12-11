import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  forwardRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import {
  ControlContainer,
  FormsModule,
  NG_VALUE_ACCESSOR,
  type ControlValueAccessor,
} from '@angular/forms';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzPopoverModule } from 'ng-zorro-antd/popover';
import { NzSelectModule, type NzSelectComponent } from 'ng-zorro-antd/select';
import { NzTagModule } from 'ng-zorro-antd/tag';

import { DialogPopoverSchoolResource } from './dialog-popover-school-resource';
import { DialogSelectSchoolResource } from './dialog-select-school-resource';
import { toSchoolPick, type SchoolSelectorChange, type SchoolSelectorValue } from './types';

import type { SchoolResourceRow } from '@/modules/_example/schoolResource/_api';

/**
 * 学校选择器（双入口）：点输入开简易浮层 `dialog-popover`；点右侧图标开完整抽屉 `dialog-select`。
 * 多选折叠为 1 个 tag，悬浮展开全部。
 * 表单控件（`formControlName` / `ngModel`），值为 `SchoolSelectorValue | SchoolSelectorValue[] | null`。
 * 对齐 kv3 `SchoolPopoverSelector.vue` / kr `SchoolPopoverSelector`。
 */
@Component({
  selector: 'ka-school-popover-selector',
  imports: [
    DialogPopoverSchoolResource,
    DialogSelectSchoolResource,
    FormsModule,
    NzIconModule,
    NzPopoverModule,
    NzSelectModule,
    NzTagModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SchoolPopoverSelector),
      multi: true,
    },
  ],
  // 自身即表单控件：内部下拉与浮层 / 抽屉列表的 ngModel 不归属外层表单
  viewProviders: [{ provide: ControlContainer, useValue: null }],
  host: {
    class: 'school-popover-selector',
    '[class.is-multiple]': 'multiple()',
    '[class.is-empty]': '!selected().length',
  },
  template: `
    <nz-select
      #select
      class="school-popover-selector-trigger"
      nz-popover
      nzPopoverPlacement="topLeft"
      nzPopoverOverlayClassName="do-selector-tags-popover"
      [nzPopoverTrigger]="showTagsPopover() ? 'hover' : null"
      [nzPopoverMouseEnterDelay]="0.3"
      [nzPopoverMouseLeaveDelay]="0.14"
      [nzPopoverContent]="tagsTpl"
      [nzMode]="multiple() ? 'multiple' : 'default'"
      [nzAllowClear]="clearable()"
      [nzDisabled]="isDisabled()"
      [nzPlaceHolder]="placeholder()"
      [nzMaxTagCount]="maxTagCount()"
      [nzMaxTagPlaceholder]="omittedTpl"
      [nzShowArrow]="true"
      [ngModel]="selectValue()"
      (ngModelChange)="onSelectChange($event)"
      (nzOpenChange)="onOpenChange($event)"
      (nzBlur)="onTouched()"
    >
      @for (item of selected(); track item.id) {
        <nz-option
          [nzValue]="item.id"
          [nzLabel]="item.label"
        />
      }
    </nz-select>

    @if (!isDisabled()) {
      <button
        type="button"
        class="school-popover-selector-batch-ico"
        title="完整选择"
        aria-label="完整选择"
        [class.is-active]="drawerOpen()"
        (click)="$event.stopPropagation(); openDrawer()"
      >
        <nz-icon nzType="control" />
      </button>
    }

    <ng-template
      #omittedTpl
      let-omitted
    >
      + {{ omitted.length }}
    </ng-template>
    <ng-template #tagsTpl>
      <div class="do-selector-tags-panel">
        @for (item of selected(); track item.id) {
          <nz-tag
            class="do-selector-tag"
            nzMode="closeable"
            (nzOnClose)="$event.preventDefault(); removeById(item.id)"
          >
            {{ item.label }}
          </nz-tag>
        }
      </div>
    </ng-template>

    <ka-dialog-popover-school-resource
      [open]="popoverOpen()"
      [anchor]="anchor"
      [isMultiple]="multiple()"
      [lockEnabledStatus]="lockEnabledStatus()"
      [checkedRows]="checkedRows()"
      [defaultPageSize]="popoverPageSize()"
      [paginated]="paginated()"
      (cancelled)="popoverOpen.set(false)"
      (confirmed)="onConfirm($event)"
    />

    <ka-dialog-select-school-resource
      [open]="drawerOpen()"
      [isMultiple]="multiple()"
      [lockEnabledStatus]="lockEnabledStatus()"
      [checkedRows]="checkedRows()"
      [defaultPageSize]="defaultPageSize()"
      [paginated]="paginated()"
      (cancelled)="drawerOpen.set(false)"
      (confirmed)="onConfirm($event)"
    />
  `,
})
export class SchoolPopoverSelector implements ControlValueAccessor {
  readonly multiple = input(false);
  readonly clearable = input(true);
  readonly disabled = input(false);
  readonly lockEnabledStatus = input(true);
  readonly placeholder = input('请选择学校');
  /** 完整抽屉内默认分页大小（缺省：多选 5 / 单选 10） */
  readonly defaultPageSize = input<number>();
  /** 简易浮层页大小；默认 20 */
  readonly popoverPageSize = input(20);
  /** false：浮层 / 抽屉内 List 均不分页一次拉满 */
  readonly paginated = input(true);

  private readonly select = viewChild.required<NzSelectComponent>('select');
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly value = signal<SchoolSelectorChange | null>(null);
  private readonly formDisabled = signal(false);
  protected readonly popoverOpen = signal(false);
  protected readonly drawerOpen = signal(false);

  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly selected = computed<SchoolSelectorValue[]>(() => {
    const value = this.value();
    if (!value) return [];
    return Array.isArray(value) ? value : [value];
  });
  protected readonly selectValue = computed(() =>
    this.multiple() ? this.selected().map((item) => item.id) : (this.selected()[0]?.id ?? null),
  );
  protected readonly maxTagCount = computed(() => (this.multiple() ? 1 : Infinity));
  protected readonly checkedRows = computed(() => this.selected().map((item) => item.item));
  /** 浮层 / 抽屉打开时压住悬浮 tags 面板 */
  protected readonly showTagsPopover = computed(
    () =>
      this.multiple() &&
      !this.isDisabled() &&
      this.selected().length > 0 &&
      !this.popoverOpen() &&
      !this.drawerOpen(),
  );
  /** 浮层锚点：选择器根节点（含右侧图标） */
  protected readonly anchor: HTMLElement = this.hostEl.nativeElement;

  private onChange: (value: SchoolSelectorChange | null) => void = () => {};
  protected onTouched: () => void = () => {};

  writeValue(value: SchoolSelectorChange | null | undefined) {
    this.value.set(value ?? (this.multiple() ? [] : null));
  }

  registerOnChange(fn: (value: SchoolSelectorChange | null) => void) {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void) {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean) {
    this.formDisabled.set(disabled);
  }

  private emit(next: SchoolSelectorChange | null) {
    this.value.set(next);
    this.onChange(next);
  }

  /** 下拉不展开，改为打开简易浮层 */
  protected onOpenChange(visible: boolean) {
    if (!visible) return;
    this.select().setOpenState(false);
    if (!this.isDisabled()) this.popoverOpen.set(true);
  }

  protected openDrawer() {
    if (this.isDisabled()) return;
    this.popoverOpen.set(false);
    this.drawerOpen.set(true);
  }

  /** 仅承接清空 / 多选删 tag；选择走浮层 / 抽屉 */
  protected onSelectChange(next: string | string[] | null) {
    if (this.multiple()) {
      const ids = Array.isArray(next) ? next : [];
      this.emit(this.selected().filter((item) => ids.includes(item.id)));
      return;
    }
    if (next == null) this.emit(null);
  }

  protected removeById(id: string) {
    this.emit(this.selected().filter((item) => item.id !== id));
  }

  protected onConfirm(rows: SchoolResourceRow | SchoolResourceRow[] | undefined) {
    if (this.multiple()) {
      const list = Array.isArray(rows) ? rows : rows ? [rows] : [];
      this.emit(list.map(toSchoolPick));
    } else {
      const row = Array.isArray(rows) ? rows[0] : rows;
      this.emit(row ? toSchoolPick(row) : null);
    }
    this.popoverOpen.set(false);
    this.drawerOpen.set(false);
  }
}
