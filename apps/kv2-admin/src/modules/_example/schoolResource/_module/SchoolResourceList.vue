<template>
  <div
    class="page-school-resource-list"
    :class="{ 'in-dialog': inDialog, 'in-popover': inPopover }"
  >
    <DoFilterPanel
      :line="1"
      :loading="tableLoading"
      @search="search(true)"
    >
      <el-form
        class="with-btn"
        inline
        label-width="80px"
        @submit.prevent
      >
        <el-form-item label="学校名称">
          <el-input
            v-model="listFilters.schoolName"
            clearable
            placeholder="不限"
            @keyup.enter="search(true)"
          />
        </el-form-item>

        <el-form-item
          label="状态"
          label-width="52px"
        >
          <el-radio-group
            v-model="listFilters.status"
            size="small"
            :disabled="statusFilterLocked"
            @change="search(true)"
          >
            <el-radio-button label="">不限</el-radio-button>
            <el-radio-button
              v-for="eachStatus in $MAPS.example.schoolResource.schoolStatus.options"
              :key="eachStatus.value"
              :label="eachStatus.value"
            >
              {{ eachStatus.label }}
            </el-radio-button>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template
        v-if="!statusFilterLocked"
        #ctl
      >
        <el-button
          :disabled="tableLoading"
          @click="handleReset"
        >
          重置
        </el-button>
      </template>
    </DoFilterPanel>

    <div
      v-if="inPopover && isMultiple"
      class="school-resource-popover-picked"
    >
      已勾 {{ selectRows.length }} 所
    </div>

    <el-alert
      v-if="!paginated && tableTotal > tableData.length"
      class="school-resource-truncate-tip"
      type="warning"
      :closable="false"
      show-icon
      :title="`当前仅加载前 ${tableData.length} 条（共 ${tableTotal} 条），请开启分页或缩小筛选`"
    />

    <!--
      选择器金标：全选勾选只放在勾选列 #header（与行内 do-select-cell 同列对齐）。
      禁止塞进 TableWrap #batch / DoTableHeader。
    -->
    <TableWrap
      :class="{
        'drawer-pick-table-wrap': inDialog,
        'popover-pick-table-wrap': inPopover,
      }"
      :enable-do-header="!enableSelector"
    >
      <template
        v-if="!enableSelector"
        #batch
      >
        <div class="batch-control">
          <span>批量操作：</span>
          <el-button
            class="ml-5"
            type="success"
            size="small"
            plain
            :disabled="!selectRows.length"
            :loading="batchEnableLoading"
            @click="toBatchSwitch(SCHOOL_STATUS_ENABLED)"
          >
            批量启用
          </el-button>
          <el-button
            class="ml-5"
            type="warning"
            size="small"
            plain
            :disabled="!selectRows.length"
            :loading="batchDisableLoading"
            @click="toBatchSwitch(SCHOOL_STATUS_DISABLED)"
          >
            批量停用
          </el-button>
        </div>
      </template>

      <el-table
        v-loading="tableLoading"
        class="do-inner-scroller page-table hide-table-border"
        :class="{
          'school-resource-pick-table': inDialog || inPopover,
          'school-resource-popover-table': inPopover,
        }"
        :data="tableData"
        :max-height="tableMaxHeight"
        :highlight-current-row="enableSelector && !isMultiple"
        border
        stripe
        @row-click="onRowClick"
      >
        <el-table-column
          fixed="left"
          width="55"
          align="center"
        >
          <template
            v-if="isMultiple"
            #header
          >
            <div
              class="do-select-cell batch-select-box"
              :class="[statusOfSelect, { active: statusOfSelect !== 'none-selected' }]"
              @click.stop="toggleBatchSelect"
            >
              <el-icon v-if="statusOfSelect === 'all-selected'"><Check /></el-icon>
              <el-icon v-if="statusOfSelect === 'half-selected'"><Minus /></el-icon>
            </div>
          </template>
          <template #default="{ row }">
            <div
              class="do-select-cell"
              :class="{
                active: isRowSelected(row),
                single: !isMultiple,
                transparent: isRowTransparent(row),
              }"
              @click.stop="chooseRow(row)"
            >
              <el-icon><Check /></el-icon>
            </div>
          </template>
        </el-table-column>

        <el-table-column
          label="学校名称"
          prop="schoolName"
          min-width="160"
          class-name="name-slot-cell"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <CellNameId
              :id="row.id"
              :name="row.schoolName"
            />
          </template>
        </el-table-column>
        <el-table-column
          label="状态"
          prop="status"
          width="100"
          align="center"
        >
          <template #default="{ row }">
            <CellState
              :value="row.status"
              :active-value="SCHOOL_STATUS_ENABLED"
              :inactive-value="SCHOOL_STATUS_DISABLED"
              :active-label="
                $MAPS.example.schoolResource.schoolStatus.getLabel(SCHOOL_STATUS_ENABLED)
              "
              :inactive-label="
                $MAPS.example.schoolResource.schoolStatus.getLabel(SCHOOL_STATUS_DISABLED)
              "
              :switchable="!enableSelector"
              :switching="isStatusSwitching(row.id)"
              active-tips="确认启用该学校？"
              inactive-tips="确认停用该学校？"
              @switch="switchSchoolStatus(row, $event)"
            />
          </template>
        </el-table-column>
        <el-table-column
          v-if="!inPopover"
          label="备注"
          prop="remark"
          min-width="140"
          show-overflow-tooltip
        />
        <el-table-column
          v-if="!inPopover"
          label="创建时间"
          prop="createTime"
          min-width="160"
        >
          <template #default="{ row }">
            <CellDateTime :value="row.createTime" />
          </template>
        </el-table-column>

        <el-table-column
          v-if="!inPopover"
          width="140"
          fixed="right"
          class-name="ops-column"
        >
          <template #header>
            <el-button
              type="primary"
              size="small"
              @click.stop="openCreate"
            >
              新建学校
            </el-button>
          </template>
          <template #default="{ row }">
            <div class="line-actions">
              <el-button
                type="primary"
                plain
                size="small"
                icon="el-icon-edit"
                title="编辑"
                aria-label="编辑"
                @click.stop="openEdit(row)"
              />
              <el-button
                type="danger"
                plain
                size="small"
                icon="el-icon-delete"
                title="删除"
                aria-label="删除"
                @click.stop="removeRow(row)"
              />
            </div>
          </template>
        </el-table-column>

        <template #empty>
          <el-empty
            v-if="tableLoadFailed"
            description="列表加载失败"
            :image-size="80"
          >
            <el-button
              type="primary"
              plain
              size="small"
              @click="retryLoad"
            >
              重试
            </el-button>
          </el-empty>
          <el-empty
            v-else-if="!tableLoading"
            description="暂无数据"
            :image-size="80"
          />
        </template>
      </el-table>

      <template
        v-if="paginated && !inPopover"
        #ft
      >
        <BasePagination
          enable-refresh
          :refresh-loading="tableLoading"
          :page-num="listFilters.pageNum ?? 1"
          :page-size="listFilters.pageSize ?? 10"
          :total="tableTotal"
          :page-sizes="pageSizeOptions"
          @page-change="handlePageChange"
          @size-change="handleSizeChange"
          @refresh="refresh()"
        />
      </template>
    </TableWrap>

    <!-- 弹层态：Vue2 无 Teleport，分页节点挂载后移到壳层底栏「重置」右侧 -->
    <div
      v-if="paginated && inPopover && popoverPagerTo"
      ref="popoverPagerRef"
      class="school-resource-popover-pager-slot"
    >
      <BasePagination
        class="school-resource-popover-pager"
        small
        enable-refresh
        layout="total, prev, pager, next"
        :refresh-loading="tableLoading"
        :page-num="listFilters.pageNum ?? 1"
        :page-size="listFilters.pageSize ?? 10"
        :total="tableTotal"
        @page-change="handlePageChange"
        @size-change="handleSizeChange"
        @refresh="refresh()"
      />
    </div>

    <DialogEditSchoolResource
      v-if="!inPopover"
      ref="dialogEditRef"
      @success="search(false)"
    />
  </div>
</template>

<script setup lang="ts">
import { Message as ElMessage, MessageBox as ElMessageBox } from 'element-ui';
import { computed, ref, toRef, watch } from 'vue';

import DialogEditSchoolResource from './DialogEditSchoolResource.vue';

import { Check, Minus } from '@/components/icons/elIcons';
import { useAdminTableMaxHeight } from '@/composables/useAdminTableMaxHeight';
import { useDomPortal } from '@/composables/useDomPortal';
import { useDrawerPickListMaxHeight } from '@/composables/useDrawerPickListMaxHeight';
import { useRowSelector } from '@/composables/useRowSelector';
import { useTableQuery } from '@/composables/useTableQuery';
import {
  requestBatchSwitchSchoolResource,
  requestDeleteSchoolResource,
  requestSchoolResourcePage,
  type SchoolResourceRow,
} from '@/modules/_example/schoolResource/_api';
import {
  SCHOOL_STATUS_DISABLED,
  SCHOOL_STATUS_ENABLED,
} from '@/modules/_example/schoolResource/_map/schoolStatus';

const props = withDefaults(
  defineProps<{
    enableSelector?: boolean;
    isMultiple?: boolean;
    inDialog?: boolean;
    /** 简易弹层：同表点选，隐藏写操作列与备注/时间等次要列 */
    inPopover?: boolean;
    /** false 时不分页，一次拉满（仍走同一 List） */
    paginated?: boolean;
    /** 弹层底栏分页挂载点（CSS 选择器，如 `#school-popover-pager-xxx`） */
    popoverPagerTo?: string;
    enableCache?: boolean;
    lineKey?: string;
    checkedIds?: Array<string | number>;
    lockEnabledStatus?: boolean;
    defaultPageSize?: number;
  }>(),
  {
    enableSelector: false,
    isMultiple: true,
    inDialog: false,
    inPopover: false,
    paginated: true,
    popoverPagerTo: undefined,
    enableCache: false,
    lineKey: 'id',
    checkedIds: () => [],
    lockEnabledStatus: false,
    defaultPageSize: 10,
  },
);

const emit = defineEmits<{
  (e: 'change', value: SchoolResourceRow | SchoolResourceRow[] | undefined): void;
  (e: 'refresh-start'): void;
  (e: 'loaded'): void;
  (e: 'load-failed'): void;
}>();

const pageMaxHeight = useAdminTableMaxHeight('.page-school-resource-list', 400);
const { maxHeight: drawerTableMaxHeight, remeasureAfterLayout: remeasureDrawer } =
  useDrawerPickListMaxHeight('school-resource-pick-table');
/** 弹层分页已挪到底栏，表体可略高 */
const POPOVER_TABLE_MAX_HEIGHT = 260;
const tableMaxHeight = computed(() => {
  if (props.inPopover) return POPOVER_TABLE_MAX_HEIGHT;
  if (props.inDialog) return drawerTableMaxHeight.value;
  return pageMaxHeight.value;
});
async function remeasureAfterLayout() {
  if (props.inPopover) return;
  await remeasureDrawer();
}

const popoverPagerRef = ref<HTMLElement>();
useDomPortal(
  popoverPagerRef,
  computed(() => props.popoverPagerTo),
);

const dialogEditRef = ref<InstanceType<typeof DialogEditSchoolResource>>();
const batchEnableLoading = ref(false);
const batchDisableLoading = ref(false);
const statusSwitchingIds = ref<Record<string, boolean>>({});

const statusFilterLocked = computed(() => props.enableSelector && props.lockEnabledStatus);
const pageSizeOptions = computed(() => {
  if (props.inPopover) return [10, 20, 50];
  if (props.inDialog && props.defaultPageSize === 5) return [5, 10, 20];
  return [10, 20, 50];
});

const selectionApi = {
  syncPageFromCache: () => {},
};

const {
  listFilters,
  tableData,
  tableTotal,
  tableLoading,
  tableLoadFailed,
  search,
  refresh,
  handlePageChange,
  handleSizeChange,
  reset,
} = useTableQuery<SchoolResourceRow, { schoolName: string; status: string | number }>({
  defaultFilters: {
    schoolName: '',
    status: statusFilterLocked.value ? SCHOOL_STATUS_ENABLED : '',
  },
  defaultPageSize: props.paginated ? props.defaultPageSize : 500,
  immediate: !props.enableSelector,
  fetcher: async (query, signal) =>
    requestSchoolResourcePage(query, signal) as Promise<{
      data: { lists: SchoolResourceRow[]; total: number };
    }>,
  transformQuery(query) {
    if (statusFilterLocked.value) {
      query.status = SCHOOL_STATUS_ENABLED;
    }
    if (!props.paginated) {
      query.pageNum = 1;
      query.pageSize = 500;
    }
    return query;
  },
  onBeforeSearch() {
    if (props.enableSelector) emit('refresh-start');
  },
  onLoaded() {
    if (props.enableCache) selectionApi.syncPageFromCache();
    if (props.enableSelector) emit('loaded');
  },
  onError() {
    if (props.enableSelector) emit('load-failed');
  },
});

const enableSelectorRef = toRef(props, 'enableSelector');
const isMultipleRef = toRef(props, 'isMultiple');
const enableCacheRef = toRef(props, 'enableCache');
const checkedIdsRef = toRef(props, 'checkedIds');

const {
  selectRows,
  statusOfSelect,
  isRowSelected,
  isRowTransparent,
  chooseRow,
  toggleBatchSelect,
  setChecked,
  clearSelection,
  syncPageFromCache,
} = useRowSelector<SchoolResourceRow>({
  tableData,
  lineKey: props.lineKey as 'id',
  isMultiple: isMultipleRef,
  enableCache: enableCacheRef,
  enableSelector: enableSelectorRef,
  checkedIds: checkedIdsRef,
  onChange: (value) => emit('change', value),
});

selectionApi.syncPageFromCache = syncPageFromCache;

function retryLoad() {
  void search(false).catch(() => undefined);
}

function handleReset() {
  reset({
    schoolName: '',
    status: statusFilterLocked.value ? SCHOOL_STATUS_ENABLED : '',
  });
}

function onRowClick(row: SchoolResourceRow) {
  if (!props.enableSelector) return;
  chooseRow(row);
}

function openCreate() {
  dialogEditRef.value?.open();
}

function openEdit(row: SchoolResourceRow) {
  dialogEditRef.value?.open(row);
}

async function removeRow(row: SchoolResourceRow) {
  await ElMessageBox.confirm(`确认删除「${row.schoolName}」？`, '提示', { type: 'warning' });
  await requestDeleteSchoolResource({ id: row.id });
  ElMessage.success('删除成功');
  void search(false);
}

async function toBatchSwitch(status: number) {
  const ids = selectRows.value.map((row) => row.id);
  if (!ids.length) return;
  const actionLabel = status === SCHOOL_STATUS_ENABLED ? '启用' : '停用';
  await ElMessageBox.confirm(`确定${actionLabel}所选的 ${ids.length} 所学校？`, '提示', {
    type: 'warning',
  });
  const loadingRef = status === SCHOOL_STATUS_ENABLED ? batchEnableLoading : batchDisableLoading;
  loadingRef.value = true;
  try {
    await requestBatchSwitchSchoolResource(ids, status);
    ElMessage.success(`${actionLabel}成功`);
    clearSelection();
    void search(false);
  } finally {
    loadingRef.value = false;
  }
}

function isStatusSwitching(id: string) {
  return !!statusSwitchingIds.value[id];
}

async function switchSchoolStatus(row: SchoolResourceRow, nextStatus: string | number | boolean) {
  const key = row.id;
  statusSwitchingIds.value = { ...statusSwitchingIds.value, [key]: true };
  try {
    await requestBatchSwitchSchoolResource([row.id], Number(nextStatus));
    row.status = Number(nextStatus);
    ElMessage.success(Number(nextStatus) === SCHOOL_STATUS_ENABLED ? '已启用' : '已停用');
  } finally {
    const nextMap = { ...statusSwitchingIds.value };
    delete nextMap[key];
    statusSwitchingIds.value = nextMap;
  }
}

watch(
  () => props.lockEnabledStatus,
  (locked) => {
    if (props.enableSelector && locked) {
      listFilters.status = SCHOOL_STATUS_ENABLED;
    }
  },
  { immediate: true },
);

defineExpose({
  setChecked,
  clearSelection,
  search,
  resetFilters: handleReset,
  remeasureAfterLayout,
});
</script>

<style lang="scss" scoped>
.page-school-resource-list {
  box-sizing: border-box;

  &.in-dialog,
  &.in-popover {
    display: flex;
    flex-direction: column;
    min-height: 0;
    flex: 1;
    overflow: hidden;
    padding: 0;
  }
}

.batch-control {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: var(--ku-text-secondary, #909399);
}

.school-resource-popover-picked {
  flex: none;
  margin: 2px 0 8px;
  color: var(--ku-text-secondary, #909399);
  font-size: 12px;
  line-height: 18px;
  text-align: left;
}

.ml-5 {
  margin-left: 5px;
}
</style>
