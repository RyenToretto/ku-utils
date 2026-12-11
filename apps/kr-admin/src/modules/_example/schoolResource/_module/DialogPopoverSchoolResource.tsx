import { Button } from 'antd';
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';

import SchoolResourceList from './SchoolResourceList';

import type { SchoolResourceRow } from '@/modules/_example/schoolResource/_api';

export type DialogPopoverSchoolResourceProps = {
  open: boolean;
  /** 浮层锚点（选择器根节点），按其 rect 定位 */
  anchorRef: React.RefObject<HTMLElement | null>;
  isMultiple?: boolean;
  lockEnabledStatus?: boolean;
  /** 打开时回显的已选行 */
  checkedRows?: SchoolResourceRow[];
  defaultPageSize?: number;
  paginated?: boolean;
  onCancel: () => void;
  onConfirm: (value: SchoolResourceRow | SchoolResourceRow[] | undefined) => void;
};

const PANEL_WIDTH_PX = 720;
const MIN_PANEL_WIDTH_PX = 320;
const VIEW_MARGIN_PX = 8;
const GAP_PX = 6;
/** body portal：高于 antd Modal/Drawer（≈1100）；可用固定高值，勿与框架弹层争抢同一递增器 */
export const DIALOG_POPOVER_Z_INDEX = 5200;

/** 学校简易选择浮层：无 header；底栏重置左、关闭+确定右；分页 portal 到重置旁。对齐 kv3 `DialogPopoverSchoolResource.vue` */
export default function DialogPopoverSchoolResource({
  open,
  anchorRef,
  isMultiple = false,
  lockEnabledStatus = true,
  checkedRows = [],
  defaultPageSize = 20,
  paginated = true,
  onCancel,
  onConfirm,
}: DialogPopoverSchoolResourceProps) {
  const pagerHostId = `school-popover-pager-${useId().replace(/:/g, '')}`;
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({ visibility: 'hidden' });
  const [opened, setOpened] = useState<SchoolResourceRow[]>([]);
  const [picked, setPicked] = useState<SchoolResourceRow[]>([]);
  /** 重置时递增，List 重挂以恢复筛选与勾选 */
  const [listKey, setListKey] = useState(0);

  // 仅在打开瞬间快照已选（渲染期派生，List 只挂载一次），浮层内勾选不回写外部
  const [prevOpen, setPrevOpen] = useState(false);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setOpened(checkedRows);
      setPicked(checkedRows);
      setListKey((k) => k + 1);
    }
  }

  function layoutPanel() {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const width = Math.min(
      Math.max(Math.max(rect.width, PANEL_WIDTH_PX), MIN_PANEL_WIDTH_PX),
      window.innerWidth - VIEW_MARGIN_PX * 2,
    );
    const left = Math.min(
      Math.max(VIEW_MARGIN_PX, rect.left),
      window.innerWidth - VIEW_MARGIN_PX - width,
    );
    const panelHeight = panelRef.current?.offsetHeight || 480;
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
    setPanelStyle({
      position: 'fixed',
      zIndex: DIALOG_POPOVER_Z_INDEX,
      top: Math.round(top),
      left: Math.round(left),
      width: Math.round(width),
      maxHeight: Math.round(maxHeight),
    });
  }

  useLayoutEffect(() => {
    if (!open) return;
    layoutPanel();
    const el = panelRef.current;
    el?.focus();
    window.addEventListener('scroll', layoutPanel, true);
    window.addEventListener('resize', layoutPanel);
    const observer = el ? new ResizeObserver(layoutPanel) : null;
    if (el) observer?.observe(el);
    return () => {
      window.removeEventListener('scroll', layoutPanel, true);
      window.removeEventListener('resize', layoutPanel);
      observer?.disconnect();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      // 仅放过浮层内筛选项弹出的下拉/日期层；点 Modal 其它区域应关闭浮层
      if (
        (target as HTMLElement).closest?.(
          '.ant-select-dropdown, .ant-picker-dropdown, .ant-popover, .ant-message',
        )
      ) {
        return;
      }
      onCancel();
    }
    document.addEventListener('mousedown', onPointerDown, true);
    return () => document.removeEventListener('mousedown', onPointerDown, true);
  }, [open, onCancel]);

  function handleReset() {
    setPicked(opened);
    setListKey((k) => k + 1);
  }

  if (!open) return null;

  return createPortal(
    <div
      ref={panelRef}
      className="dialog-popover-school-resource"
      tabIndex={-1}
      style={panelStyle}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          onCancel();
        }
      }}
    >
      <div className="dialog-popover-school-resource-body">
        <SchoolResourceList
          key={listKey}
          enableSelector
          inPopover
          paginated={paginated}
          popoverPagerTo={`#${pagerHostId}`}
          isMultiple={isMultiple}
          checkedRows={opened}
          lockEnabledStatus={lockEnabledStatus}
          defaultPageSize={defaultPageSize}
          onChange={(value) => {
            const list = Array.isArray(value) ? value : value ? [value] : [];
            setPicked(isMultiple ? list : list.slice(0, 1));
          }}
          onLoaded={layoutPanel}
        />
      </div>

      <div className="dialog-popover-school-resource-foot">
        <div className="dialog-popover-school-resource-foot-left">
          <Button
            size="small"
            onClick={handleReset}
          >
            重置
          </Button>
          <div
            id={pagerHostId}
            className="dialog-popover-school-resource-pager"
          />
        </div>
        <div className="dialog-popover-school-resource-foot-right">
          <Button
            size="small"
            onClick={onCancel}
          >
            关闭
          </Button>
          <Button
            type="primary"
            size="small"
            onClick={() => onConfirm(isMultiple ? picked : picked[0])}
          >
            确定
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
