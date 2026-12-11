import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  type ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  type OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzTableModule } from 'ng-zorro-antd/table';

import { DialogEditSchoolResource } from './dialog-edit-school-resource';

import { CellDateTime } from '@/components/cell-date-time';
import { CellNameId } from '@/components/cell-name-id';
import { CellState } from '@/components/cell-state';
import { DoFilterPanel } from '@/components/do-filter-panel';
import { DoSelectBatchBox, DoSelectCell } from '@/components/do-select-cell';
import { ListPaginationBar } from '@/components/list-pagination-bar';
import { TableWrap, TableWrapFooter } from '@/components/table-wrap';
import { injectAdminTableMaxHeight } from '@/composables/inject-admin-table-max-height';
import { injectFlexColumns } from '@/composables/inject-flex-columns';
import { injectRowSelector } from '@/composables/inject-row-selector';
import { MAX_PAGE_SIZE, injectTableQuery } from '@/composables/inject-table-query';
import maps from '@/maps';
import { SchoolResourceApi, type SchoolResourceRow } from '@/modules/_example/schoolResource/_api';
import {
  SCHOOL_STATUS_DISABLED,
  SCHOOL_STATUS_ENABLED,
} from '@/modules/_example/schoolResource/_map/school-status';
import { injectConfirm } from '@/plugins/confirm';

type SchoolResourceFilters = { schoolName: string; status: number | '' };

/**
 * 页面、筛选区 / 表单里的多个选择器会同时挂载多个 List（Popover 与 Drawer 各一份），
 * 测宽 / 测高的 document.querySelector 须按实例唯一类名定位，不能共用 `.page-school-resource-list`
 */
let listInstanceSeq = 0;

/** 弹层分页已挪到底栏，表体可略高 */
const POPOVER_TABLE_MAX_HEIGHT = 260;

/** 简易弹层：仅勾选 / 名称 / 状态三列 */
const POPOVER_COLUMNS = [
  { key: 'select', width: 55 },
  { key: 'schoolName', minWidth: 160 },
  { key: 'status', width: 100 },
];

const COLUMNS = [
  { key: 'select', width: 55 },
  { key: 'schoolName', minWidth: 160 },
  { key: 'status', width: 100 },
  { key: 'remark', minWidth: 140 },
  { key: 'createTime', minWidth: 160 },
  { key: 'ops', width: 140 },
];

@Component({
  selector: 'ka-school-resource-list',
  imports: [
    CellDateTime,
    CellNameId,
    CellState,
    DialogEditSchoolResource,
    DoFilterPanel,
    DoSelectBatchBox,
    DoSelectCell,
    FormsModule,
    ListPaginationBar,
    NzAlertModule,
    NzButtonModule,
    NzEmptyModule,
    NzIconModule,
    NzInputModule,
    NzRadioModule,
    NzTableModule,
    TableWrap,
    TableWrapFooter,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'page-school-resource-list',
    '[class]': 'instanceClass',
    '[class.in-dialog]': 'inDialog()',
    '[class.in-popover]': 'inPopover()',
  },
  template: `
    <ka-do-filter-panel
      [labelWidth]="80"
      [line]="1"
      [loading]="query.tableLoading()"
      (searchClick)="query.search(true)"
    >
      <div class="do-filter-field">
        <span class="do-filter-field-label">学校名称</span>
        <nz-input-wrapper nzAllowClear>
          <input
            nz-input
            placeholder="不限"
            [ngModel]="query.filters().schoolName"
            (ngModelChange)="query.setListFilters({ schoolName: $event ?? '' })"
            (keydown.enter)="query.search(true)"
          />
        </nz-input-wrapper>
      </div>
      <div class="do-filter-field">
        <span class="do-filter-field-label do-filter-field-label-sm">状态</span>
        <nz-radio-group
          nzButtonStyle="solid"
          nzSize="small"
          [nzDisabled]="statusFilterLocked()"
          [ngModel]="query.filters().status"
          (ngModelChange)="query.setListFilters({ status: $event }); query.search(true)"
        >
          <label
            nz-radio-button
            nzValue=""
          >
            不限
          </label>
          @for (option of statusMap.options; track option.value) {
            <label
              nz-radio-button
              [nzValue]="option.value"
            >
              {{ option.label }}
            </label>
          }
        </nz-radio-group>
      </div>
      @if (!statusFilterLocked()) {
        <button
          filterCtl
          nz-button
          [disabled]="query.tableLoading()"
          (click)="handleReset()"
        >
          重置
        </button>
      }
    </ka-do-filter-panel>

    @if (inPopover() && isMultiple()) {
      <div class="school-resource-popover-picked">已勾 {{ selector.selectRows().length }} 所</div>
    }

    @if (!paginated() && query.tableTotal() > query.tableData().length) {
      <nz-alert
        class="school-resource-truncate-tip"
        nzType="warning"
        nzShowIcon
        [nzMessage]="
          '当前仅加载前 ' +
          query.tableData().length +
          ' 条（共 ' +
          query.tableTotal() +
          ' 条），请开启分页或缩小筛选'
        "
      />
    }

    <ka-table-wrap
      [class.drawer-pick-table-wrap]="inDialog()"
      [class.popover-pick-table-wrap]="inPopover()"
      [enableDoHeader]="!enableSelector()"
    >
      @if (!enableSelector()) {
        <div
          tableBatch
          class="batch-control"
        >
          <span>批量操作：</span>
          <button
            nz-button
            nzSize="small"
            class="btn-plain-success"
            [disabled]="!selector.selectRows().length"
            [nzLoading]="batchEnableLoading()"
            (click)="toBatchSwitch(enabled)"
          >
            批量启用
          </button>
          <button
            nz-button
            nzSize="small"
            class="btn-plain-warning"
            [disabled]="!selector.selectRows().length"
            [nzLoading]="batchDisableLoading()"
            (click)="toBatchSwitch(disabled)"
          >
            批量停用
          </button>
        </div>
      }

      <nz-table
        #table
        class="do-inner-scroller page-table"
        nzSize="middle"
        [class.school-resource-pick-table]="inDialog() || inPopover()"
        [class.school-resource-popover-table]="inPopover()"
        [nzData]="query.tableData()"
        [nzLoading]="query.tableLoading()"
        [nzFrontPagination]="false"
        [nzShowPagination]="false"
        [nzNoResult]="emptyTpl"
        [nzScroll]="{ y: tableMaxHeight() + 'px' }"
        [nzWidthConfig]="columns.widthConfig()"
      >
        <thead>
          <tr>
            <th
              nzLeft
              nzAlign="center"
            >
              @if (isMultiple()) {
                <ka-do-select-batch-box
                  [status]="selector.statusOfSelect()"
                  (click)="$event.stopPropagation(); selector.toggleBatchSelect()"
                />
              }
            </th>
            <th>学校名称</th>
            <th nzAlign="center">状态</th>
            @if (!inPopover()) {
              <th>备注</th>
              <th>创建时间</th>
              <th
                nzRight
                class="ops-column"
              >
                <button
                  nz-button
                  nzType="primary"
                  nzSize="small"
                  (click)="openEdit(null)"
                >
                  新建学校
                </button>
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of table.data; track row.id) {
            <tr
              [class.current-row]="enableSelector() && !isMultiple() && selector.isRowSelected(row)"
              (click)="enableSelector() && selector.chooseRow(row)"
            >
              <td
                nzLeft
                nzAlign="center"
              >
                <ka-do-select-cell
                  [active]="selector.isRowSelected(row)"
                  [single]="!isMultiple()"
                  [transparent]="selector.isRowTransparent(row)"
                  (choose)="selector.chooseRow(row)"
                />
              </td>
              <td class="name-slot-cell">
                <ka-cell-name-id
                  [id]="row.id"
                  [name]="row.schoolName"
                />
              </td>
              <td nzAlign="center">
                <ka-cell-state
                  [modelValue]="row.status"
                  [activeValue]="enabled"
                  [inactiveValue]="disabled"
                  [activeLabel]="statusMap.getLabel(enabled)"
                  [inactiveLabel]="statusMap.getLabel(disabled)"
                  [switchable]="!enableSelector()"
                  [switching]="!!statusSwitchingIds()[row.id]"
                  activeTips="确认启用该学校？"
                  inactiveTips="确认停用该学校？"
                  (switchChange)="switchSchoolStatus(row, $event)"
                />
              </td>
              @if (!inPopover()) {
                <td nzEllipsis>{{ row.remark || '—' }}</td>
                <td><ka-cell-date-time [value]="row.createTime" /></td>
                <td
                  nzRight
                  class="ops-column"
                >
                  <div class="line-actions">
                    <button
                      nz-button
                      class="btn-plain-primary"
                      nzSize="small"
                      title="编辑"
                      aria-label="编辑"
                      (click)="$event.stopPropagation(); openEdit(row)"
                    >
                      <nz-icon nzType="edit" />
                    </button>
                    <button
                      nz-button
                      class="btn-plain-danger"
                      nzSize="small"
                      title="删除"
                      aria-label="删除"
                      (click)="$event.stopPropagation(); confirmDelete(row)"
                    >
                      <nz-icon nzType="delete" />
                    </button>
                  </div>
                </td>
              }
            </tr>
          }
        </tbody>
      </nz-table>

      @if (paginated() && !inPopover()) {
        <ka-list-pagination-bar
          tableFooter
          [pageNum]="query.pageNum()"
          [pageSize]="query.pageSize()"
          [total]="query.tableTotal()"
          [loading]="query.tableLoading()"
          [pageSizeOptions]="pageSizeOptions()"
          [enableRefresh]="true"
          (pageChange)="query.handlePageChange($event)"
          (sizeChange)="query.handleSizeChange($event)"
          (refresh)="query.search(false)"
        />
      }
    </ka-table-wrap>

    <!-- 弹层态：分页节点挂载后移到壳层底栏「重置」右侧，避免与表体抢高度 -->
    @if (paginated() && inPopover() && popoverPagerTo()) {
      <div
        #popoverPagerSlot
        class="school-resource-popover-pager-slot"
      >
        <ka-list-pagination-bar
          [compact]="true"
          [pageNum]="query.pageNum()"
          [pageSize]="query.pageSize()"
          [total]="query.tableTotal()"
          [loading]="query.tableLoading()"
          [enableRefresh]="true"
          (pageChange)="query.handlePageChange($event)"
          (sizeChange)="query.handleSizeChange($event)"
          (refresh)="query.search(false)"
        />
      </div>
    }

    <ng-template #emptyTpl>
      @if (query.tableLoadFailed()) {
        <nz-empty
          nzNotFoundImage="simple"
          nzNotFoundContent="列表加载失败"
          [nzNotFoundFooter]="retryTpl"
        />
      } @else if (!query.tableLoading()) {
        <nz-empty
          nzNotFoundImage="simple"
          nzNotFoundContent="暂无数据"
        />
      }
    </ng-template>
    <ng-template #retryTpl>
      <button
        nz-button
        class="btn-plain-primary"
        nzSize="small"
        (click)="query.search(false)"
      >
        重试
      </button>
    </ng-template>

    @if (!inPopover()) {
      <ka-dialog-edit-school-resource
        [open]="editOpen()"
        [row]="editRow()"
        (closed)="editOpen.set(false)"
        (success)="query.search(false)"
      />
    }
  `,
})
export class SchoolResourceList implements OnInit {
  readonly enableSelector = input(false);
  readonly isMultiple = input(true);
  readonly inDialog = input(false);
  /** 简易弹层：同表点选，隐藏写操作列与备注/时间等次要列 */
  readonly inPopover = input(false);
  /** false 时不分页，一次拉满（仍走同一 List） */
  readonly paginated = input(true);
  /** 弹层底栏分页挂载点（CSS 选择器，如 `#school-popover-pager-xxx`） */
  readonly popoverPagerTo = input<string>();
  /** 选择器模式回显的已选行 */
  readonly checkedRows = input<SchoolResourceRow[]>([]);
  readonly lockEnabledStatus = input(false);
  readonly defaultPageSize = input<number>();
  readonly selectionChange = output<SchoolResourceRow | SchoolResourceRow[] | undefined>();
  readonly loaded = output<void>();
  readonly loadFailed = output<void>();

  private readonly api = inject(SchoolResourceApi);
  private readonly message = inject(NzMessageService);
  private readonly confirm = injectConfirm();
  protected readonly statusMap = maps.example.schoolResource.schoolStatus;
  protected readonly enabled = SCHOOL_STATUS_ENABLED;
  protected readonly disabled = SCHOOL_STATUS_DISABLED;

  protected readonly statusFilterLocked = computed(
    () => this.enableSelector() && this.lockEnabledStatus(),
  );
  protected readonly pageSizeOptions = computed(() =>
    !this.inPopover() && this.inDialog() && this.defaultPageSize() === 5
      ? [5, 10, 20]
      : [10, 20, 50],
  );

  protected readonly editOpen = signal(false);
  protected readonly editRow = signal<SchoolResourceRow | null>(null);
  protected readonly batchEnableLoading = signal(false);
  protected readonly batchDisableLoading = signal(false);
  protected readonly statusSwitchingIds = signal<Record<string, boolean>>({});

  protected readonly query = injectTableQuery<SchoolResourceRow, SchoolResourceFilters>({
    defaultFilters: { schoolName: '', status: '' },
    defaultPageSize: 10,
    immediate: false,
    fetcher: (query, signal) => this.api.requestSchoolResourcePage(query, signal),
    transformQuery: (q) => {
      if (this.statusFilterLocked()) q['status'] = SCHOOL_STATUS_ENABLED;
      if (!this.paginated()) {
        q['pageNum'] = 1;
        q['pageSize'] = MAX_PAGE_SIZE;
      }
      return q;
    },
    onLoaded: () => this.loaded.emit(),
    onError: () => this.loadFailed.emit(),
  });
  protected readonly selector = injectRowSelector<SchoolResourceRow>({
    tableData: this.query.tableData,
    lineKey: 'id',
    isMultiple: this.isMultiple,
    onChange: (value) => {
      if (this.enableSelector()) this.selectionChange.emit(value);
    },
  });
  protected readonly instanceClass = `page-school-resource-list-${++listInstanceSeq}`;
  private readonly pageMaxHeight = injectAdminTableMaxHeight(`.${this.instanceClass}`, 400);
  protected readonly tableMaxHeight = computed(() =>
    this.inPopover() ? POPOVER_TABLE_MAX_HEIGHT : this.pageMaxHeight(),
  );
  protected readonly columns = injectFlexColumns(
    computed(() => (this.inPopover() ? POPOVER_COLUMNS : COLUMNS)),
    `.${this.instanceClass}`,
  );
  private readonly popoverPagerSlot = viewChild<ElementRef<HTMLElement>>('popoverPagerSlot');

  constructor() {
    // Angular 无 Teleport：分页节点渲染后移到壳层底栏宿主（宿主在 List 之后才进 DOM 也无妨，effect 随 viewChild 重跑）
    // Angular 销毁组件只摘宿主节点；被手工迁走的节点不在宿主内，须自行 remove（销毁 / 重置换 key 时），否则残留在 footer
    effect((onCleanup) => {
      const el = this.popoverPagerSlot()?.nativeElement;
      const selector = this.popoverPagerTo();
      if (!el || !selector) return;
      const host = document.querySelector(selector);
      if (host && el.parentElement !== host) host.appendChild(el);
      onCleanup(() => el.remove());
    });
  }

  ngOnInit() {
    const rows = this.checkedRows();
    if (rows.length) {
      this.selector.setChecked(
        rows.map((row) => row.id),
        rows,
        true,
      );
    }
    void this.query.reset(
      this.initialFilters(),
      this.paginated() ? this.defaultPageSize() : MAX_PAGE_SIZE,
    );
  }

  private initialFilters(): SchoolResourceFilters {
    return {
      schoolName: '',
      status: this.statusFilterLocked() ? SCHOOL_STATUS_ENABLED : '',
    };
  }

  protected handleReset() {
    void this.query.reset(this.initialFilters());
  }

  protected openEdit(row: SchoolResourceRow | null) {
    this.editRow.set(row);
    this.editOpen.set(true);
  }

  protected toBatchSwitch(nextStatus: number) {
    const ids = this.selector.selectRows().map((row) => row.id);
    if (!ids.length) return;
    const actionLabel = nextStatus === SCHOOL_STATUS_ENABLED ? '启用' : '停用';
    const setLoading =
      nextStatus === SCHOOL_STATUS_ENABLED ? this.batchEnableLoading : this.batchDisableLoading;
    this.confirm({
      content: `确定${actionLabel}所选的 ${ids.length} 所学校？`,
      onOk: async () => {
        setLoading.set(true);
        try {
          await this.api.requestBatchSwitchSchoolResource(ids, nextStatus);
          this.message.success(`${actionLabel}成功`);
          this.selector.clearSelection();
          void this.query.search(false);
        } finally {
          setLoading.set(false);
        }
      },
    });
  }

  protected confirmDelete(row: SchoolResourceRow) {
    this.confirm({
      content: `确认删除「${row.schoolName}」？`,
      onOk: async () => {
        await this.api.requestDeleteSchoolResource({ id: row.id });
        this.message.success('删除成功');
        void this.query.search(false);
      },
    });
  }

  protected async switchSchoolStatus(
    row: SchoolResourceRow,
    nextStatus: string | number | boolean,
  ) {
    const key = row.id;
    this.statusSwitchingIds.update((prev) => ({ ...prev, [key]: true }));
    try {
      await this.api.requestBatchSwitchSchoolResource([row.id], Number(nextStatus));
      this.query.patchRow((item) => item.id === row.id, { status: Number(nextStatus) });
      this.message.success(Number(nextStatus) === SCHOOL_STATUS_ENABLED ? '已启用' : '已停用');
    } finally {
      this.statusSwitchingIds.update((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }
}
