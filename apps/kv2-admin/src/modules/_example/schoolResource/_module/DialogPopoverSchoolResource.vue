<template>
  <div
    v-show="panelVisible"
    ref="panelRef"
    class="dialog-popover-school-resource"
    tabindex="-1"
    :style="panelStyle"
    @keydown.esc.stop.prevent="hide"
  >
    <div class="dialog-popover-school-resource-body">
      <SchoolResourceList
        v-if="visibleTable"
        ref="schoolListRef"
        :checked-ids="checkedIds"
        :is-multiple="isMultiple"
        :enable-selector="true"
        :in-popover="true"
        :paginated="paginated"
        :popover-pager-to="`#${pagerHostId}`"
        :enable-cache="isMultiple"
        :lock-enabled-status="lockEnabledStatus"
        :default-page-size="defaultPageSize"
        @loaded="onListLoaded"
        @change="handleChosen"
      />
    </div>

    <div class="dialog-popover-school-resource-foot">
      <div class="dialog-popover-school-resource-foot-left">
        <el-button
          plain
          size="small"
          @click="resetPanel"
        >
          重置
        </el-button>
        <div
          :id="pagerHostId"
          class="dialog-popover-school-resource-pager"
        />
      </div>
      <div class="dialog-popover-school-resource-foot-right">
        <el-button
          size="small"
          @click="hide"
        >
          关闭
        </el-button>
        <el-button
          type="primary"
          size="small"
          @click="confirmPanel"
        >
          确定
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PopupManager } from 'element-ui/lib/utils/popup';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, type CSSProperties } from 'vue';

import SchoolResourceList from './SchoolResourceList.vue';

import type { SchoolResourceRow } from '@/modules/_example/schoolResource/_api';

const props = withDefaults(
  defineProps<{
    multiple?: boolean;
    valueKey?: string;
    lockEnabledStatus?: boolean;
    defaultPageSize?: number;
    paginated?: boolean;
  }>(),
  {
    multiple: false,
    valueKey: 'id',
    lockEnabledStatus: true,
    defaultPageSize: 20,
    paginated: true,
  },
);
const emit = defineEmits<{
  (e: 'change', value: SchoolResourceRow | SchoolResourceRow[] | undefined): void;
  (e: 'close'): void;
}>();
const PANEL_WIDTH_PX = 720;
const MIN_PANEL_WIDTH_PX = 320;
const VIEW_MARGIN_PX = 8;
const GAP_PX = 6;

const panelVisible = ref(false);
const visibleTable = ref(false);
const panelStyle = ref<CSSProperties>({});
const panelRef = ref<HTMLElement>();
const schoolListRef = ref<InstanceType<typeof SchoolResourceList>>();
const selectorModel = ref<SchoolResourceRow[]>([]);
const openedModel = ref<SchoolResourceRow[]>([]);
const anchorEl = ref<HTMLElement | null>(null);
const pagerHostId = `school-popover-pager-${Math.random().toString(36).slice(2, 10)}`;

const isMultiple = computed(() => !!props.multiple);
const checkedIds = computed(() =>
  selectorModel.value.map(
    (row) => row[props.valueKey as keyof SchoolResourceRow] as string | number,
  ),
);

function normalizeEmit(
  origin: SchoolResourceRow | SchoolResourceRow[] | undefined,
): SchoolResourceRow | SchoolResourceRow[] | undefined {
  if (isMultiple.value) {
    if (Array.isArray(origin)) return origin;
    return origin ? [origin] : [];
  }
  if (Array.isArray(origin)) return origin[0];
  return origin || undefined;
}

function handleChosen(evt: SchoolResourceRow | SchoolResourceRow[] | undefined) {
  const nextList = Array.isArray(evt) ? [...evt] : evt ? [evt] : [];
  selectorModel.value = isMultiple.value ? nextList : nextList.slice(0, 1);
}

function onListLoaded() {
  void nextTick(() => {
    schoolListRef.value?.setChecked(checkedIds.value, selectorModel.value, true);
    layoutPanel();
  });
}

function layoutPanel() {
  const anchor = anchorEl.value;
  if (!panelVisible.value || !anchor) return;
  const rect = anchor.getBoundingClientRect();
  const width = Math.min(
    Math.max(Math.max(rect.width, PANEL_WIDTH_PX), MIN_PANEL_WIDTH_PX),
    window.innerWidth - VIEW_MARGIN_PX * 2,
  );
  const left = Math.min(
    Math.max(VIEW_MARGIN_PX, rect.left),
    window.innerWidth - VIEW_MARGIN_PX - width,
  );
  const panelHeight = panelRef.value?.offsetHeight || 480;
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
  // 与 Element UI PopupManager 对齐，避免写死层级被后续弹层反超
  const zIndex = PopupManager.nextZIndex();
  panelStyle.value = {
    position: 'fixed',
    zIndex,
    top: `${Math.round(top)}px`,
    left: `${Math.round(left)}px`,
    width: `${Math.round(width)}px`,
    maxHeight: `${Math.round(maxHeight)}px`,
  };
}

function onDocPointerDown(event: MouseEvent) {
  if (!panelVisible.value) return;
  const target = event.target as Node | null;
  if (!target) return;
  if (panelRef.value?.contains(target)) return;
  if (anchorEl.value?.contains(target)) return;
  const el = target as HTMLElement;
  if (el.closest?.('.el-popper, .el-select-dropdown, .el-picker-panel, .el-message-box')) return;
  hide();
}

function bindGlobal() {
  window.addEventListener('scroll', layoutPanel, true);
  window.addEventListener('resize', layoutPanel);
  document.addEventListener('mousedown', onDocPointerDown, true);
}

function unbindGlobal() {
  window.removeEventListener('scroll', layoutPanel, true);
  window.removeEventListener('resize', layoutPanel);
  document.removeEventListener('mousedown', onDocPointerDown, true);
}

function hide() {
  panelVisible.value = false;
  visibleTable.value = false;
  unbindGlobal();
  emit('close');
}

function resetPanel() {
  selectorModel.value = openedModel.value.map((row) => ({ ...row }));
  schoolListRef.value?.resetFilters?.();
  void nextTick(() => {
    schoolListRef.value?.setChecked(checkedIds.value, selectorModel.value, true);
  });
}

function confirmPanel() {
  emit('change', normalizeEmit(selectorModel.value));
  hide();
}

async function show(
  anchor: HTMLElement | null,
  ids: Array<string | number> = [],
  checkedRows: SchoolResourceRow[] = [],
) {
  anchorEl.value = anchor;
  // 已打开：只重定位，勿重置勾选（再点输入会 blur→visible-change 再次 show）
  if (panelVisible.value) {
    layoutPanel();
    panelRef.value?.focus?.();
    return;
  }
  if (checkedRows.length) {
    selectorModel.value = checkedRows.map((row) => ({ ...row }));
  } else if (ids.length) {
    selectorModel.value = ids.map(
      (id) => ({ [props.valueKey]: String(id) }) as unknown as SchoolResourceRow,
    );
  } else {
    selectorModel.value = [];
  }
  openedModel.value = selectorModel.value.map((row) => ({ ...row }));
  panelVisible.value = true;
  visibleTable.value = true;
  layoutPanel();
  bindGlobal();
  await nextTick();
  layoutPanel();
  await schoolListRef.value?.search?.(true);
  await nextTick();
  layoutPanel();
  panelRef.value?.focus?.();
}

/** Vue 2 无 Teleport：根节点挂载后移到 body，避开祖先 overflow / transform 裁剪（同 Element UI popper） */
onMounted(() => {
  const el = panelRef.value;
  if (el) document.body.appendChild(el);
});

onBeforeUnmount(() => {
  hide();
  unbindGlobal();
  panelRef.value?.remove();
});

defineExpose({ show, hide });
</script>

<style lang="scss" scoped>
.dialog-popover-school-resource {
  display: flex;
  box-sizing: border-box;
  flex-direction: column;
  max-height: min(560px, calc(100vh - 24px));
  overflow: hidden;
  background: var(--ku-bg-card-elevated, #fcf8f2);
  border: 1px solid var(--ku-border-light, #ddd4c6);
  border-radius: 8px;
  box-shadow: var(--ku-box-shadow, 0 8px 24px rgba(0, 0, 0, 0.12));
  outline: none;
}

.dialog-popover-school-resource-body {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  padding: 10px 12px 0;
  overflow: hidden;
}

.dialog-popover-school-resource-body :deep(.page-school-resource-list.in-popover) {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
}

.dialog-popover-school-resource-body :deep(.popover-pick-table-wrap) {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
}

.dialog-popover-school-resource-body :deep(.popover-pick-table-wrap .table-wrap__bd) {
  min-height: 0;
  flex: 1;
  overflow: hidden;
}

.dialog-popover-school-resource-foot {
  /* 与 Element UI size=small 同高，避免被全局分页 30/32 拉飞 */
  --popover-foot-ctrl-h: 28px;
  display: flex;
  flex: none;
  gap: 12px;
  align-items: center;
  margin-top: 4px;
  padding: 10px 12px 12px;
  background: var(--ku-fill-blank, #f9f5ee);
}

.dialog-popover-school-resource-foot-left {
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  gap: 10px;
  align-items: center;
}

.dialog-popover-school-resource-pager {
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  align-items: center;
  overflow-x: auto;
  overflow-y: hidden;
}

.dialog-popover-school-resource-foot-right {
  display: flex;
  flex: 0 0 auto;
  gap: 8px;
  align-items: center;
  margin-left: auto;
}

.dialog-popover-school-resource-foot-right .el-button + .el-button {
  margin-left: 0;
}
</style>

<style lang="scss">
/* 非 scoped：分页节点由 List 移入底栏，且需压过全局 .el-pagination.is-background 的 min-width */
.dialog-popover-school-resource-foot .el-button--small {
  box-sizing: border-box;
  height: var(--popover-foot-ctrl-h, 28px);
  min-height: var(--popover-foot-ctrl-h, 28px);
  padding: 0 11px;
  font-size: 12px;
}

.dialog-popover-school-resource-pager .school-resource-popover-pager-slot,
.dialog-popover-school-resource-pager .school-resource-popover-pager.do-pagination {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  padding: 0;
  margin: 0;
  background: transparent;
  white-space: nowrap;
}

.dialog-popover-school-resource-pager .do-pagination-refresh.el-button {
  box-sizing: border-box;
  width: var(--popover-foot-ctrl-h, 28px);
  height: var(--popover-foot-ctrl-h, 28px);
  min-height: var(--popover-foot-ctrl-h, 28px);
  padding: 0;
}

.dialog-popover-school-resource-pager .el-pagination {
  align-items: center;
  flex-wrap: nowrap;
  padding: 0;
  font-size: 12px;
  white-space: nowrap;
}

.dialog-popover-school-resource-pager .el-pagination.is-background .btn-prev,
.dialog-popover-school-resource-pager .el-pagination.is-background .btn-next,
.dialog-popover-school-resource-pager .el-pagination.is-background .el-pager li {
  box-sizing: border-box;
  min-width: var(--popover-foot-ctrl-h, 28px);
  height: var(--popover-foot-ctrl-h, 28px);
  line-height: calc(var(--popover-foot-ctrl-h, 28px) - 2px);
}

.dialog-popover-school-resource-pager .el-pagination__total {
  margin-right: 4px;
  height: var(--popover-foot-ctrl-h, 28px);
  font-size: 12px;
  line-height: var(--popover-foot-ctrl-h, 28px);
}
</style>
