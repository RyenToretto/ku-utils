import { nextTick, onBeforeUnmount, onMounted, watch, type Ref } from 'vue';

/**
 * Vue 2 无 Teleport：把组件内某节点挂载后移到 `to`（CSS 选择器）命中的宿主里。
 * 节点仍由原组件渲染与响应。
 *
 * **必须**在卸载时 `el.remove()`：Vue 2 只摘组件根节点，不会清理已被 `appendChild`
 * 迁走的子节点；否则宿主里会残留失效 DOM（如弹层底栏叠多个分页）。
 * `to` 未命中时不移动，待 `to` / 节点变化后重试。
 */
export function useDomPortal(
  elRef: Ref<HTMLElement | undefined>,
  to: Ref<string | undefined>,
): void {
  function move() {
    const el = elRef.value;
    const selector = to.value;
    if (!el || !selector) return;
    const host = document.querySelector(selector);
    if (host && el.parentElement !== host) host.appendChild(el);
  }

  onMounted(() => {
    void nextTick(move);
  });

  watch([elRef, to], () => {
    void nextTick(move);
  });

  onBeforeUnmount(() => {
    elRef.value?.remove();
  });
}
