import { ControlOutlined } from '@ant-design/icons';
import { Popover, Select, Tag } from 'antd';
import { useMemo, useRef, useState } from 'react';

import DialogPopoverSchoolResource from './DialogPopoverSchoolResource';
import DialogSelectSchoolResource from './DialogSelectSchoolResource';
import { toSchoolPick, type SchoolSelectorChange, type SchoolSelectorValue } from './types';

import type { SchoolResourceRow } from '@/modules/_example/schoolResource/_api';

export type SchoolPopoverSelectorProps = {
  value?: SchoolSelectorChange | null;
  multiple?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  lockEnabledStatus?: boolean;
  placeholder?: string;
  /** 完整抽屉内默认分页大小（缺省：多选 5 / 单选 10） */
  defaultPageSize?: number;
  /** 简易浮层页大小；默认 20 */
  popoverPageSize?: number;
  /** false：浮层 / 抽屉内 List 均不分页一次拉满 */
  paginated?: boolean;
  style?: React.CSSProperties;
  onChange?: (value: SchoolSelectorChange | null) => void;
};

/**
 * 学校选择器（双入口）：点输入开简易浮层 `DialogPopover`；点右侧图标开完整抽屉 `DialogSelect`。
 * 多选折叠为 1 个 tag，悬浮展开全部。对齐 kv3 `SchoolPopoverSelector.vue`。
 */
export default function SchoolPopoverSelector({
  value,
  multiple = false,
  clearable = true,
  disabled = false,
  lockEnabledStatus = true,
  placeholder = '请选择学校',
  defaultPageSize,
  popoverPageSize = 20,
  paginated = true,
  style,
  onChange,
}: SchoolPopoverSelectorProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const selected = useMemo<SchoolSelectorValue[]>(() => {
    if (!value) return [];
    return Array.isArray(value) ? value : [value];
  }, [value]);
  const checkedRows = useMemo(() => selected.map((item) => item.item), [selected]);

  function removeById(id: string) {
    onChange?.(selected.filter((item) => item.id !== id));
  }

  function handlePicked(rows: SchoolResourceRow | SchoolResourceRow[] | undefined) {
    if (multiple) {
      const list = Array.isArray(rows) ? rows : rows ? [rows] : [];
      onChange?.(list.map(toSchoolPick));
    } else {
      const row = Array.isArray(rows) ? rows[0] : rows;
      onChange?.(row ? toSchoolPick(row) : null);
    }
    setPopoverOpen(false);
    setDrawerOpen(false);
  }

  function openDrawer() {
    if (disabled) return;
    setPopoverOpen(false);
    setDrawerOpen(true);
  }

  const select = (
    <Select
      className="school-popover-selector-trigger"
      mode={multiple ? 'multiple' : undefined}
      allowClear={clearable}
      disabled={disabled}
      placeholder={placeholder}
      style={{ width: '100%', minWidth: 200 }}
      open={false}
      maxTagCount={multiple ? 1 : undefined}
      maxTagPlaceholder={(omitted) => `+ ${omitted.length}`}
      value={multiple ? selected.map((item) => item.id) : selected[0]?.id}
      options={selected.map((item) => ({ value: item.id, label: item.label }))}
      onOpenChange={(visible) => {
        if (visible && !disabled) setPopoverOpen(true);
      }}
      onChange={(next: string | string[] | undefined) => {
        if (multiple) {
          const ids = Array.isArray(next) ? next : [];
          onChange?.(selected.filter((item) => ids.includes(item.id)));
          return;
        }
        if (next == null) onChange?.(null);
      }}
    />
  );

  return (
    <div
      ref={rootRef}
      className={[
        'school-popover-selector',
        multiple ? 'is-multiple' : '',
        selected.length ? '' : 'is-empty',
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
    >
      {multiple && !disabled && selected.length ? (
        <Popover
          placement="topLeft"
          arrow={false}
          mouseEnterDelay={0.3}
          mouseLeaveDelay={0.14}
          classNames={{ root: 'do-selector-tags-popover' }}
          // 浮层 / 抽屉打开时压住悬浮 tags 面板
          {...(popoverOpen || drawerOpen ? { open: false } : {})}
          content={
            <div className="do-selector-tags-panel">
              {selected.map((item) => (
                <Tag
                  key={item.id}
                  className="do-selector-tag"
                  closable
                  onClose={(e) => {
                    e.preventDefault();
                    removeById(item.id);
                  }}
                >
                  {item.label}
                </Tag>
              ))}
            </div>
          }
        >
          {select}
        </Popover>
      ) : (
        select
      )}

      {disabled ? null : (
        <button
          type="button"
          className={['school-popover-selector-batch-ico', drawerOpen ? 'is-active' : '']
            .filter(Boolean)
            .join(' ')}
          title="完整选择"
          aria-label="完整选择"
          onClick={(e) => {
            e.stopPropagation();
            openDrawer();
          }}
        >
          <ControlOutlined />
        </button>
      )}

      <DialogPopoverSchoolResource
        open={popoverOpen}
        anchorRef={rootRef}
        isMultiple={multiple}
        lockEnabledStatus={lockEnabledStatus}
        checkedRows={checkedRows}
        defaultPageSize={popoverPageSize}
        paginated={paginated}
        onCancel={() => setPopoverOpen(false)}
        onConfirm={handlePicked}
      />

      <DialogSelectSchoolResource
        open={drawerOpen}
        isMultiple={multiple}
        lockEnabledStatus={lockEnabledStatus}
        checkedRows={checkedRows}
        defaultPageSize={defaultPageSize}
        paginated={paginated}
        onCancel={() => setDrawerOpen(false)}
        onConfirm={handlePicked}
      />
    </div>
  );
}
