<template>
  <!-- 范围选择器 分开 -->
  <RangeSplitPicker
    v-if="splitPane"
    ref="splitPicker"
    v-bind="$attrs"
    v-on="$listeners"
    :value="value"
    @input="handleInput"
  />
  <!-- 范围选择器 链接 -->
  <RangeLinkPicker 
    v-else 
    ref="linkPicker" 
    v-bind="$attrs" 
    v-on="$listeners" 
    :value="value" 
    @input="handleInput" />
</template>

<script>
import RangeLinkPicker from "./range-link-picker.vue";
import RangeSplitPicker from "./range-split-picker.vue";

export default {
	name: "ElRangePicker",
	components: { RangeLinkPicker, RangeSplitPicker },
	inheritAttrs: false,
	model: {
		prop: "value",
		event: "input",
	},
	props: {
		// 选择器样式：分开或链接
		splitPane: {
			type: Boolean,
			default: true,
		},
		// 绑定值
		value: {
			type: Array,
			default: () => [null, null],
		},
	},
	methods: {
		handleInput(val) {
			this.$emit("input", val);
		},
		// 代理子组件方法
		focus() {
			const picker = this.splitPane ? this.$refs.splitPicker : this.$refs.linkPicker;
			if (picker && picker.focus) {
				picker.focus();
			}
		},
		blur() {
			const picker = this.splitPane ? this.$refs.splitPicker : this.$refs.linkPicker;
			if (picker && picker.blur) {
				picker.blur();
			}
		},
	},
};
</script>
