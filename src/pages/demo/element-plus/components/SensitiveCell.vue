<script lang="ts" setup>
const props = defineProps<{
  value: string
}>()

const visible = ref(false)
const cellRef = ref<HTMLElement | null>(null)

// 点击单元格显示数据
function handleClick(event: MouseEvent) {
  event.stopPropagation()
  visible.value = true
}

// 检查点击是否在单元格内部
function isClickInside(target: Node | null): boolean {
  if (!cellRef.value || !target) return false
  return cellRef.value.contains(target)
}

// 检查是否点击了Element Plus的弹窗元素（包括关闭按钮）
// 这些元素通常会使用 @click.stop 阻止事件冒泡
function isElementPlusPopup(target: Node | null): boolean {
  if (!target || target.nodeType !== Node.ELEMENT_NODE) return false
  const el = target as Element

  // 检查所有可能的Element Plus弹窗元素
  return !!(
    el.closest(".el-notification") // 通知
    || el.closest(".el-message") // 消息提示
    || el.closest(".el-message-box") // 对话框
    || el.closest(".el-dialog") // 弹窗
    || el.closest(".el-popover") // 气泡卡片
    || el.closest(".el-dropdown") // 下拉菜单
    || el.closest(".el-select-dropdown") // 选择框下拉
    || el.closest(".el-picker-panel") // 日期选择器面板
  )
}

// 核心解决方案1：使用捕获阶段监听 click 事件
// 为什么能工作？因为 event.stopPropagation() 只能阻止冒泡阶段，
// 它不能阻止捕获阶段的事件传播！
//
// 事件传播顺序：
//   捕获阶段（window → document → ... → target）
//   → 目标阶段
//   → 冒泡阶段（target → ... → document → window）
//
// @click.stop 只阻止了冒泡阶段，捕获阶段仍然正常触发
function handleDocumentClickCapture(event: MouseEvent) {
  if (!visible.value) return

  const target = event.target as Node

  // 如果点击不在单元格内部 或 点击了弹窗元素，隐藏数据
  if (!isClickInside(target) || isElementPlusPopup(target)) {
    visible.value = false
  }
}

// 核心解决方案2：使用 mousedown 事件作为补充
// Element Plus 通常只阻止 click 事件冒泡，不阻止 mousedown 事件
function handleDocumentMouseDown(event: MouseEvent) {
  if (!visible.value) return

  const target = event.target as Node

  if (!isClickInside(target) || isElementPlusPopup(target)) {
    visible.value = false
  }
}

// 处理窗口失焦（点击浏览器外部）
// 当用户点击浏览器以外的区域时，浏览器窗口会触发 blur 事件
function handleWindowBlur() {
  visible.value = false
}

onMounted(() => {
  // 使用捕获阶段监听，绕过 @click.stop 的阻止
  document.addEventListener("click", handleDocumentClickCapture, true)
  // mousedown 事件作为补充（有些场景可能先触发 mousedown）
  document.addEventListener("mousedown", handleDocumentMouseDown)
  // 监听窗口失焦事件
  window.addEventListener("blur", handleWindowBlur)
})

onUnmounted(() => {
  document.removeEventListener("click", handleDocumentClickCapture, true)
  document.removeEventListener("mousedown", handleDocumentMouseDown)
  window.removeEventListener("blur", handleWindowBlur)
})

const displayValue = computed(() => {
  return visible.value ? props.value : "*****"
})
</script>

<template>
  <span
    ref="cellRef"
    class="sensitive-cell"
    @click.stop="handleClick"
  >
    {{ displayValue }}
  </span>
</template>

<style lang="scss" scoped>
.sensitive-cell {
  cursor: pointer;
  user-select: none;
  display: inline-block;
  min-width: 60px;

  &:hover {
    color: var(--el-color-primary);
  }
}
</style>
