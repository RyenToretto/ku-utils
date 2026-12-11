<template>
  <div
    ref="rootRef"
    class="school-popover-selector"
    :class="{ 'is-empty': isEmpty, 'is-multiple': isMultiple }"
    @mouseenter="onHoverEnter"
    @mouseleave="onHoverLeave"
  >
    <el-select
      ref="selectRef"
      class="school-popover-selector-trigger"
      :model-value="selectModel"
      :multiple="isMultiple"
      :clearable="clearable"
      :disabled="disabled"
      :placeholder="placeholder || '请选择学校'"
      :collapse-tags="isMultiple"
      :collapse-tags-tooltip="false"
      :max-collapse-tags="1"
      popper-class="school-popover-selector-dropdown"
      @visible-change="onVisibleChange"
      @clear="clearValue"
      @remove-tag="(id: unknown) => onRemoveTag(String(id))"
    >
      <el-option
        v-for="item in selectedList"
        :key="String(item.id)"
        :label="item.label"
        :value="item.id"
      />
    </el-select>

    <button
      v-if="!disabled"
      type="button"
      class="school-popover-selector-batch-ico"
      :class="{ 'is-active': drawerOpened }"
      title="完整选择"
      aria-label="完整选择"
      @click.stop="openDrawer"
    >
      <el-icon><Operation /></el-icon>
    </button>

    <Teleport to="body">
      <div
        v-show="tagsPanelVisible"
        class="do-selector-tags-panel"
        :style="tagsPanelStyle"
        @mouseenter="onHoverEnter"
        @mouseleave="onHoverLeave"
      >
        <el-tag
          v-for="item in selectedList"
          :key="String(item.id)"
          class="do-selector-tag"
          size="small"
          closable
          disable-transitions
          @close="onRemoveTag(String(item.id))"
        >
          {{ item.label }}
        </el-tag>
      </div>
    </Teleport>

    <DialogPopoverSchoolResource
      ref="popoverSelectRef"
      :multiple="isMultiple"
      :lock-enabled-status="lockEnabledStatus"
      :default-page-size="popoverPageSize"
      :paginated="paginated"
      @change="onPickerChange"
      @close="popoverOpened = false"
    />

    <DialogSelectSchoolResource
      ref="dialogSelectRef"
      :multiple="isMultiple"
      :lock-enabled-status="lockEnabledStatus"
      :default-page-size="defaultPageSize"
      :paginated="paginated"
      @change="onPickerChange"
      @close="drawerOpened = false"
    />
  </div>
</template>

<script setup lang="ts">
import { Operation } from '@element-plus/icons-vue';
import type { SelectInstance } from 'element-plus';
import { useZIndex } from 'element-plus';
import { computed, nextTick, onBeforeUnmount, ref, type CSSProperties } from 'vue';

import type { SchoolResourceRow } from '../_api';

import DialogPopoverSchoolResource from './DialogPopoverSchoolResource.vue';
import DialogSelectSchoolResource from './DialogSelectSchoolResource.vue';
import { toSchoolPick, type SchoolSelectorValue } from './types';

const props = withDefaults(
  defineProps<{
    modelValue?: SchoolSelectorValue | SchoolSelectorValue[] | null;
    multiple?: boolean;
    disabled?: boolean;
    clearable?: boolean;
    placeholder?: string;
    lockEnabledStatus?: boolean;
    defaultPageSize?: number;
    /** 简易弹层页大小；默认 20 */
    popoverPageSize?: number;
    /** false：弹层 / 抽屉内 List 均不分页一次拉满 */
    paginated?: boolean;
  }>(),
  {
    modelValue: null,
    multiple: false,
    disabled: false,
    clearable: true,
    placeholder: undefined,
    lockEnabledStatus: true,
    defaultPageSize: undefined,
    popoverPageSize: 20,
    paginated: true,
  },
);

const emit = defineEmits<{
  'update:modelValue': [value: SchoolSelectorValue | SchoolSelectorValue[] | null];
  change: [value: SchoolSelectorValue | SchoolSelectorValue[] | null];
}>();

const { nextZIndex } = useZIndex();

const rootRef = ref<HTMLElement>();
const selectRef = ref<SelectInstance>();
const popoverSelectRef = ref<InstanceType<typeof DialogPopoverSchoolResource>>();
const dialogSelectRef = ref<InstanceType<typeof DialogSelectSchoolResource>>();
const hoverActive = ref(false);
const popoverOpened = ref(false);
const drawerOpened = ref(false);
const tagsPanelStyle = ref<CSSProperties>({});
const isMultiple = computed(() => !!props.multiple);
let showHoverTimer: ReturnType<typeof setTimeout> | null = null;
let hideHoverTimer: ReturnType<typeof setTimeout> | null = null;
const HOVER_SHOW_DELAY_MS = 300;
const HOVER_HIDE_DELAY_MS = 140;
const TAGS_PANEL_GAP = 6;
const TAGS_PANEL_VIEWPORT_MARGIN = 8;
const TAGS_PANEL_PREFER_ABOVE_MIN = 160;

const selectedList = computed<SchoolSelectorValue[]>(() => {
  const value = props.modelValue;
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
});

const isEmpty = computed(() => selectedList.value.length === 0);

const tagsPanelVisible = computed(
  () =>
    isMultiple.value &&
    !props.disabled &&
    selectedList.value.length > 0 &&
    hoverActive.value &&
    !popoverOpened.value &&
    !drawerOpened.value,
);

const selectModel = computed<string | Array<string> | undefined>(() => {
  if (isMultiple.value) {
    return selectedList.value.map((item) => item.id);
  }
  return selectedList.value[0]?.id;
});

function emitValue(next: SchoolSelectorValue | SchoolSelectorValue[] | null) {
  emit('update:modelValue', next);
  emit('change', next);
}

function updateTagsPanelPosition() {
  const el = rootRef.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const spaceAbove = rect.top - TAGS_PANEL_GAP - TAGS_PANEL_VIEWPORT_MARGIN;
  const spaceBelow = window.innerHeight - rect.bottom - TAGS_PANEL_GAP - TAGS_PANEL_VIEWPORT_MARGIN;
  const placeAbove = spaceAbove >= TAGS_PANEL_PREFER_ABOVE_MIN || spaceAbove >= spaceBelow;
  tagsPanelStyle.value = {
    position: 'fixed',
    left: `${rect.left}px`,
    top: placeAbove ? `${rect.top - TAGS_PANEL_GAP}px` : `${rect.bottom + TAGS_PANEL_GAP}px`,
    transform: placeAbove ? 'translateY(-100%)' : undefined,
    width: `${Math.max(rect.width, 240)}px`,
    maxHeight: `${Math.max(placeAbove ? spaceAbove : spaceBelow, 0)}px`,
    zIndex: nextZIndex(),
  };
}

function bindPositionListeners() {
  window.addEventListener('scroll', updateTagsPanelPosition, true);
  window.addEventListener('resize', updateTagsPanelPosition);
}

function unbindPositionListeners() {
  window.removeEventListener('scroll', updateTagsPanelPosition, true);
  window.removeEventListener('resize', updateTagsPanelPosition);
}

function clearShowHoverTimer() {
  if (!showHoverTimer) return;
  clearTimeout(showHoverTimer);
  showHoverTimer = null;
}

function clearHideHoverTimer() {
  if (!hideHoverTimer) return;
  clearTimeout(hideHoverTimer);
  hideHoverTimer = null;
}

function clearHoverTimers() {
  clearShowHoverTimer();
  clearHideHoverTimer();
}

function showTagsPanel() {
  hoverActive.value = true;
  nextTick(() => {
    updateTagsPanelPosition();
    bindPositionListeners();
  });
}

function onHoverEnter() {
  if (!isMultiple.value || props.disabled || !selectedList.value.length) return;
  clearHideHoverTimer();
  if (hoverActive.value) return;
  clearShowHoverTimer();
  showHoverTimer = setTimeout(() => {
    showHoverTimer = null;
    showTagsPanel();
  }, HOVER_SHOW_DELAY_MS);
}

function onHoverLeave() {
  clearShowHoverTimer();
  clearHideHoverTimer();
  hideHoverTimer = setTimeout(() => {
    hoverActive.value = false;
    unbindPositionListeners();
    hideHoverTimer = null;
  }, HOVER_HIDE_DELAY_MS);
}

function blurSelect() {
  nextTick(() => {
    selectRef.value?.blur();
  });
}

function currentPickPayload() {
  const rows = selectedList.value.map((item) => item.item);
  const ids = selectedList.value.map((item) => item.id);
  return { ids, rows };
}

function openPopover() {
  if (props.disabled) return;
  hoverActive.value = false;
  unbindPositionListeners();
  const { ids, rows } = currentPickPayload();
  // 已打开时 show 幂等（只重定位），避免再点输入清掉未确认勾选
  popoverOpened.value = true;
  popoverSelectRef.value?.show(rootRef.value ?? null, ids, rows);
}

function openDrawer() {
  if (props.disabled) return;
  blurSelect();
  popoverSelectRef.value?.hide();
  popoverOpened.value = false;
  hoverActive.value = false;
  unbindPositionListeners();
  drawerOpened.value = true;
  const { ids, rows } = currentPickPayload();
  dialogSelectRef.value?.show(ids, rows);
}

function onVisibleChange(visible: boolean) {
  if (!visible || props.disabled) return;
  blurSelect();
  openPopover();
}

function onPickerChange(value: SchoolResourceRow | SchoolResourceRow[] | undefined) {
  drawerOpened.value = false;
  popoverOpened.value = false;
  if (isMultiple.value) {
    const list = Array.isArray(value) ? value : value ? [value] : [];
    emitValue(list.map((row) => toSchoolPick(row)));
    return;
  }
  const row = Array.isArray(value) ? value[0] : value;
  emitValue(row ? toSchoolPick(row) : null);
}

function clearValue() {
  emitValue(isMultiple.value ? [] : null);
  clearHoverTimers();
  hoverActive.value = false;
  unbindPositionListeners();
}

function onRemoveTag(id: string) {
  if (!isMultiple.value) return;
  const next = selectedList.value.filter((item) => String(item.id) !== String(id));
  emitValue(next);
  nextTick(() => {
    if (!next.length) {
      clearHoverTimers();
      hoverActive.value = false;
      unbindPositionListeners();
      return;
    }
    updateTagsPanelPosition();
  });
}

onBeforeUnmount(() => {
  clearHoverTimers();
  unbindPositionListeners();
});
</script>

<style lang="scss" scoped>
.school-popover-selector {
  position: relative;
  display: inline-block;
  box-sizing: border-box;
  width: 100%;
  min-width: 200px;
  vertical-align: middle;
  line-height: normal;
}

.school-popover-selector-trigger {
  width: 100%;

  :deep(.el-select__wrapper) {
    box-sizing: border-box;
    min-height: var(--el-component-size);
    padding-right: 52px;
  }
}

.school-popover-selector.is-empty .school-popover-selector-trigger {
  :deep(.el-select__wrapper) {
    height: var(--el-component-size);
  }
}

.school-popover-selector-batch-ico {
  position: absolute;
  top: 50%;
  right: 8px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  color: var(--ku-text-placeholder, #c0c4cc);
  font-size: 15px;
  background: transparent;
  border: 0;
  border-radius: 4px;
  cursor: pointer;
  transform: translateY(-50%);
}

.school-popover-selector-batch-ico:hover,
.school-popover-selector-batch-ico.is-active {
  color: var(--ku-color-primary, #409eff);
}
</style>

<style lang="scss">
.school-popover-selector-dropdown.el-select__popper,
.school-popover-selector-dropdown {
  display: none !important;
}

.do-selector-tags-panel {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  box-sizing: border-box;
  padding: 8px 10px;
  background: var(--ku-bg-card-elevated, #fcf8f2);
  border: 1px solid var(--ku-border-light, #ddd4c6);
  border-radius: 6px;
  box-shadow: var(--ku-box-shadow-light, 0 2px 12px rgba(0, 0, 0, 0.08));
  overflow-y: auto;
}

.do-selector-tag {
  max-width: 100%;
}
</style>
