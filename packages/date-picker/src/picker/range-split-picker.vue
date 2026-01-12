<!--  范围选择器组件  用于选择日期/时间范围 支持日期范围、月份范围、年份范围等类型 -->
<template>
  <!-- 范围选择器根元素 -->
  <div
    :class="[
      'el-date-range-picker',
      'el-date-range-picker--split-pane',
      pickerSize ? `el-date-range-picker--${pickerSize}` : '',
      pickerDisabled ? 'is-disabled' : '',
      pickerVisible ? 'is-active' : '',
      rangeInputError ? 'is-error' : '',
    ]"
    @mouseenter="handleMouseEnter"
    @mouseleave="showClose = false"
    @keydown="handleKeydown"
    ref="reference"
    v-clickoutside="handleClose"
  >
    <!-- 开始时间输入框容器 -->
    <div class="el-date-range-picker__inner">
      <el-input
        :size="size"
        autocomplete="off"
        :placeholder="startPlaceholder"
        :value="displayValue && displayValue[0]"
        :disabled="pickerDisabled"
        v-bind="firstInputId"
        :readonly="!editable || readonly"
        :name="name && name[0]"
        @input="handleStartInput"
        @change="handleStartChange"
        @focus="handleInputFocus(0)"
        @blur="handleInputBlur"
        @click.native="handleInputClick(0)"
        ref="minInput"
        :class="[
          'el-date-range-picker__inner--input',
          'el-date-range-picker__inner--input-start',
          rangePreview && rangePreview.minIsPreview ? 'is-preview' : '',
          focusedInputIndex === 0 ? 'is-focused' : '',
        ]"
      >
        <i
          slot="suffix"
          :class="[
            'el-input__icon',
            'el-icon-date',
            'el-date-range-picker__inner--icon',
            'el-date-range-picker__inner--icon-start',
          ]"
        ></i>
      </el-input>
    </div>
    <!-- 范围分隔符 -->
    <slot name="range-separator">
      <span class="el-date-range-picker__separator">{{ rangeSeparator }}</span>
    </slot>
    <!-- 结束时间输入框容器 -->
    <div class="el-date-range-picker__inner">
      <el-input
        :size="size"
        autocomplete="off"
        :placeholder="endPlaceholder"
        :value="displayValue && displayValue[1]"
        :disabled="pickerDisabled"
        v-bind="secondInputId"
        :readonly="!editable || readonly"
        :name="name && name[1]"
        @input="handleEndInput"
        @change="handleEndChange"
        @focus="handleInputFocus(1)"
        @blur="handleInputBlur"
        @click.native="handleInputClick(1)"
        ref="maxInput"
        :class="[
          'el-date-range-picker__inner--input',
          'el-date-range-picker__inner--input-end',
          rangePreview && rangePreview.maxIsPreview ? 'is-preview' : '',
          focusedInputIndex === 1 ? 'is-focused' : '',
        ]"
      >
        <!-- 清除图标，当有关闭权限且没有触发器时显示 -->
        <i
          v-if="!haveTrigger"
          slot="suffix"
          @click="handleClickIcon"
          :class="[showClose ? '' + clearIcon : '']"
          class="el-input__icon el-range__close-icon"
        >
        </i>
        <!-- 否则显示日期图标 -->
        <i v-else slot="suffix" :class="['el-input__icon', 'el-icon-date']"></i>
      </el-input>
    </div>
  </div>
</template>

<script>
import Vue from "vue";
import Clickoutside from "rowinself-ui/src/utils/clickoutside";
import Emitter from "rowinself-ui/src/mixins/emitter";
import Popper from "rowinself-ui/src/utils/vue-popper";
import merge from "rowinself-ui/src/utils/merge";
import DatePanel from "../panel/date/date";
import MonthPanel from "../panel/month/month";
import YearPanel from "../panel/year/year";
import QuarterPanel from "../panel/quarter/quarter";
import TimePanel from "../panel/time/time";
import { formatDate, parseDate, isDateObject } from "rowinself-ui/src/utils/date-util";

// 从核心模块导入常量
import { DEFAULT_FORMATS } from "../core/constants";
import { panelFactory } from "../core/panel-factory";

/**
 * 根据类型获取对应的单日期面板组件
 * @param {String} type - 选择器类型
 * @returns {Object} - 对应的面板组件
 */
const getPanel = function(type) {
	if (type === "month") {
		return MonthPanel;
	} else if (type === "year") {
		return YearPanel;
	} else if (type === "quarter") {
		return QuarterPanel;
	} else if (type === "time") {
		return TimePanel;
	}
	return DatePanel;
};

/**
 * 自定义 Popper 配置对象
 */
const NewPopper = {
	props: {
		appendToBody: Popper.props.appendToBody,
		offset: Popper.props.offset,
		boundariesPadding: Popper.props.boundariesPadding,
		arrowOffset: Popper.props.arrowOffset,
		transformOrigin: Popper.props.transformOrigin,
	},
	methods: Popper.methods,
	data() {
		return merge({ visibleArrow: true }, Popper.data);
	},
	beforeDestroy: Popper.beforeDestroy,
};

export default {
	name: "ElRangeSplitPicker",

	directives: { Clickoutside },

	mixins: [Emitter, NewPopper],

	inject: {
		elForm: { default: "" },
		elFormItem: { default: "" },
	},

	props: {
		// 选择器类型：date, time, month, year, quarter
		type: {
			type: String,
			default: "date",
		},
		// 是否显示时间
		showTime: Boolean,
		// 是否使用箭头控制时间
		timeArrowControl: Boolean,
		// 是否分开面板模式
		splitPane: {
			type: Boolean,
			default: true,
		},
		size: String,
		format: String,
		valueFormat: String,
		readonly: Boolean,
		placeholder: String,
		startPlaceholder: {
			type: String,
			default: "开始日期",
		},
		endPlaceholder: {
			type: String,
			default: "结束日期",
		},
		prefixIcon: String,
		clearIcon: {
			type: String,
			default: "el-icon-circle-close",
		},
		name: {
			type: String,
			default: "",
		},
		disabled: Boolean,
		clearable: {
			type: Boolean,
			default: true,
		},
		id: {
			type: String,
			default: "",
		},
		popperClass: String,
		editable: {
			type: Boolean,
			default: true,
		},
		align: {
			type: String,
			default: "left",
		},
		value: {
			type: [Array],
			default: () => [null, null],
		},
		defaultValue: {
			type: [Date, Array],
			default: null,
		},
		defaultTime: {
			type: [String, Array],
			default: "",
		},
		rangeSeparator: {
			type: String,
			default: "至",
		},
		pickerOptions: {
			type: Object,
			default: () => ({}),
		},
		unlinkPanels: Boolean,
		validateEvent: {
			type: Boolean,
			default: true,
		},
	},

	data() {
		return {
			// 两个独立的 picker 实例
			startPicker: null,
			endPicker: null,
			// 当前激活的输入框索引 0: 开始, 1: 结束, -1: 无
			focusedInputIndex: -1,
			// 显示状态
			startVisible: false,
			endVisible: false,
			// 鼠标悬停显示关闭按钮
			showClose: false,
			// 用户输入
			userInput: null,
			// 打开时的值（用于取消恢复）
			valueOnOpen: null,
			// 输入错误状态
			rangeInputErrorState: {
				min: false,
				max: false,
			},
		};
	},

	computed: {
		pickerVisible() {
			return this.startVisible || this.endVisible;
		},

		rangeInputError() {
			return this.rangeInputErrorState.min || this.rangeInputErrorState.max;
		},

		pickerDisabled() {
			return this.disabled || (this.elForm || {}).disabled;
		},

		pickerSize() {
			return this.size || (this.elFormItem || {}).elFormItemSize || (this.$ELEMENT || {}).size;
		},

		valueIsEmpty() {
			const val = this.value;
			if (!val) return true;
			if (Array.isArray(val)) {
				return !val[0] && !val[1];
			}
			return true;
		},

		haveTrigger() {
			return true;
		},

		displayValue() {
			if (Array.isArray(this.userInput)) {
				return [
					this.userInput[0] || this.formatToString(this.parsedValue[0]) || "",
					this.userInput[1] || this.formatToString(this.parsedValue[1]) || "",
				];
			}
			return [this.formatToString(this.parsedValue[0]) || "", this.formatToString(this.parsedValue[1]) || ""];
		},

		parsedValue() {
			if (!this.value) return [null, null];
			if (Array.isArray(this.value)) {
				return this.value.map((v) => {
					if (!v) return null;
					if (isDateObject(v)) return v;
					if (this.valueFormat) {
						return parseDate(v, this.valueFormat);
					}
					return new Date(v);
				});
			}
			return [null, null];
		},

		firstInputId() {
			const obj = {};
			const id = this.id && this.id[0];
			if (id) obj.id = id;
			return obj;
		},

		secondInputId() {
			const obj = {};
			const id = this.id && this.id[1];
			if (id) obj.id = id;
			return obj;
		},

		rangePreview() {
			return null;
		},

		actualFormat() {
			return this.format || DEFAULT_FORMATS[this.type] || DEFAULT_FORMATS.date;
		},
	},

	watch: {
		value: {
			handler(val) {
				if (this.validateEvent) {
					this.dispatch("ElFormItem", "el.form.change", val);
				}
			},
			deep: true,
		},
		startVisible(val) {
			if (val) {
				// 显示开始面板时，隐藏结束面板
				if (this.endPicker) {
					this.endPicker.visible = false;
				}
				this.valueOnOpen = this.value ? [...this.value] : [null, null];
				this.showPicker(0);
			} else {
				// 隐藏开始面板
				if (this.startPicker) {
					this.startPicker.visible = false;
				}
				// 只有两个面板都关闭时才触发 blur 和 destroyPopper
				this.$nextTick(() => {
					if (!this.endVisible) {
						this.destroyPopper();
						this.userInput = null;
						if (this.validateEvent) {
							this.dispatch("ElFormItem", "el.form.blur");
						}
						this.$emit("blur", this);
					}
				});
			}
		},
		endVisible(val) {
			if (val) {
				// 显示结束面板时，隐藏开始面板
				if (this.startPicker) {
					this.startPicker.visible = false;
				}
				this.valueOnOpen = this.value ? [...this.value] : [null, null];
				this.showPicker(1);
			} else {
				// 隐藏结束面板
				if (this.endPicker) {
					this.endPicker.visible = false;
				}
				// 只有两个面板都关闭时才触发 blur 和 destroyPopper
				this.$nextTick(() => {
					if (!this.startVisible) {
						this.destroyPopper();
						this.userInput = null;
						if (this.validateEvent) {
							this.dispatch("ElFormItem", "el.form.blur");
						}
						this.$emit("blur", this);
					}
				});
			}
		},
		type() {
			this.unmountPickers();
		},
	},

	created() {
		this.popperOptions = {
			boundariesPadding: 0,
			gpuAcceleration: false,
		};
		// 设置弹出位置
		this.placement = "bottom-start";
	},

	beforeDestroy() {
		this.unmountPickers();
	},

	methods: {
		formatToString(value) {
			if (!value) return "";
			return formatDate(value, this.actualFormat);
		},

		parseString(value) {
			if (!value) return null;
			return parseDate(value, this.actualFormat);
		},

		formatToValue(date) {
			if (!date) return null;
			if (this.valueFormat) {
				return formatDate(date, this.valueFormat);
			}
			return date;
		},

		showPicker(index) {
			if (this.$isServer) return;

			// 设置参考元素为当前激活的输入框
			const inputRef = index === 0 ? this.$refs.minInput : this.$refs.maxInput;
			if (inputRef) {
				this.referenceElm = inputRef.$el || inputRef;
			}

			let picker = index === 0 ? this.startPicker : this.endPicker;
			if (!picker) {
				this.mountPicker(index);
				picker = index === 0 ? this.startPicker : this.endPicker;
			}

			if (picker) {
				// 先隐藏面板，等渲染完成后再显示
				picker.$el.style.display = "none";
				picker.visible = true;
				picker.value = this.parsedValue[index];
				picker.resetView && picker.resetView();

				// 更新 popperElm 为当前面板
				this.popperElm = picker.$el;
				// 重置 appended 标志，确保新面板能正确添加箭头
				this.appended = false;

				// 使用 createPopper 会自动处理销毁旧实例并创建新实例
				this.$nextTick(() => {
					this.createPopper(this.popperElm);
					// 延迟 50ms 后显示面板，确保渲染完成
					setTimeout(() => {
						if (picker.$el) {
							picker.$el.style.display = "block";
						}
					}, 50);
				});
			}
		},

		hidePickers() {
			if (this.startPicker) {
				this.startPicker.visible = false;
			}
			if (this.endPicker) {
				this.endPicker.visible = false;
			}
			this.destroyPopper();
			this.userInput = null;
		},

		mountPicker(index) {
			const panel = getPanel(this.type);
			const picker = new Vue(panel).$mount();

			picker.defaultValue = Array.isArray(this.defaultValue) ? this.defaultValue[index] : this.defaultValue;
			picker.defaultTime = Array.isArray(this.defaultTime) ? this.defaultTime[index] : this.defaultTime;
			picker.popperClass = this.popperClass;
			picker.showTime = this.showTime;
			picker.selectionMode = this.type === "date" ? "day" : this.type;
			picker.arrowControl = this.timeArrowControl;
			picker.format = this.actualFormat;

			// 设置 disabledDate
			const originalDisabledDate = (this.pickerOptions || {}).disabledDate;
			picker.disabledDate = (date) => {
				if (originalDisabledDate && originalDisabledDate(date)) {
					return true;
				}
				// 开始日期面板：不能选择结束日期之后的日期
				if (index === 0 && this.parsedValue[1]) {
					return date.getTime() > this.parsedValue[1].getTime();
				}
				// 结束日期面板：不能选择开始日期之前的日期
				if (index === 1 && this.parsedValue[0]) {
					return date.getTime() < this.parsedValue[0].getTime();
				}
				return false;
			};

			// 同步 pickerOptions
			const options = this.pickerOptions || {};
			for (const option in options) {
				if (options.hasOwnProperty(option) && option !== "disabledDate") {
					picker[option] = options[option];
				}
			}

			// 获取对应的输入框作为参考元素
			const inputRef = index === 0 ? this.$refs.minInput : this.$refs.maxInput;
			if (inputRef) {
				const refEl = inputRef.$el || inputRef;
				picker.width = refEl.getBoundingClientRect().width;
				// 设置参考元素
				this.referenceElm = refEl;
			}

			// 添加到 body 以便 Popper 正确定位
			document.body.appendChild(picker.$el);
			this.popperElm = picker.$el;

			// 绑定事件
			picker.$on("pick", (date, visible) => {
				this.handlePick(date, visible, index);
			});

			picker.$on("dodestroy", () => {
				this.destroyPopper();
			});

			if (index === 0) {
				this.startPicker = picker;
			} else {
				this.endPicker = picker;
			}

			// 初始更新 popper 位置
			this.$nextTick(() => {
				this.updatePopper();
			});
		},

		unmountPickers() {
			if (this.startPicker) {
				this.startPicker.$destroy();
				this.startPicker.$off();
				if (this.startPicker.$el.parentNode) {
					this.startPicker.$el.parentNode.removeChild(this.startPicker.$el);
				}
				this.startPicker = null;
			}
			if (this.endPicker) {
				this.endPicker.$destroy();
				this.endPicker.$off();
				if (this.endPicker.$el.parentNode) {
					this.endPicker.$el.parentNode.removeChild(this.endPicker.$el);
				}
				this.endPicker = null;
			}
		},

		handlePick(date, visible, index) {
			const newValue = [...(this.parsedValue || [null, null])];
			newValue[index] = date;

			// 格式化后发射
			const formattedValue = newValue.map((v) => this.formatToValue(v));
			this.$emit("input", formattedValue);
			this.$emit("change", formattedValue);

			this.userInput = null;

			// 重置面板视图
			const picker = index === 0 ? this.startPicker : this.endPicker;
			if (picker) {
				picker.resetView && picker.resetView();
			}

			if (!visible) {
				// 关闭当前面板并自动跳转到另一个输入框
				if (index === 0) {
					// 选择了开始日期，自动跳转到结束日期
					this.startVisible = false;
					this.$nextTick(() => {
						// 让结束日期输入框获得焦点并显示面板
						if (this.$refs.maxInput) {
							const inputEl = this.$refs.maxInput.$el
								? this.$refs.maxInput.$el.querySelector("input")
								: this.$refs.maxInput;
							inputEl && inputEl.focus();
						}
						this.endVisible = true;
					});
				} else {
					// 选择了结束日期
					// 如果开始日期还没选择，跳转到开始日期
					if (!newValue[0]) {
						this.endVisible = false;
						this.$nextTick(() => {
							if (this.$refs.minInput) {
								const inputEl = this.$refs.minInput.$el
									? this.$refs.minInput.$el.querySelector("input")
									: this.$refs.minInput;
								inputEl && inputEl.focus();
							}
							this.startVisible = true;
						});
					} else {
						// 开始和结束日期都已选择，关闭面板
						this.endVisible = false;
					}
				}
			}
		},

		handleInputFocus(index) {
			if (this.readonly || this.pickerDisabled) return;
			this.focusedInputIndex = index;
			// 先关闭另一个面板，再打开当前面板
			if (index === 0) {
				this.endVisible = false;
				this.startVisible = true;
			} else {
				this.startVisible = false;
				this.endVisible = true;
			}
			this.$emit("focus", this);
		},

		handleInputClick(index) {
			if (this.readonly || this.pickerDisabled) return;
			// 点击输入框时，确保对应面板显示
			// 这是对 focus 事件的补充，处理焦点已经在输入框但面板未显示的情况
			this.focusedInputIndex = index;
			if (index === 0) {
				this.endVisible = false;
				if (!this.startVisible) {
					this.startVisible = true;
				}
			} else {
				this.startVisible = false;
				if (!this.endVisible) {
					this.endVisible = true;
				}
			}
		},

		handleInputBlur() {
			this.focusedInputIndex = -1;
		},

		handleMouseEnter() {
			if (this.readonly || this.pickerDisabled) return;
			if (!this.valueIsEmpty && this.clearable) {
				this.showClose = true;
			}
		},

		handleClose() {
			this.startVisible = false;
			this.endVisible = false;
		},

		handleClickIcon(event) {
			if (this.readonly || this.pickerDisabled) return;
			if (this.showClose) {
				event.stopPropagation();
				this.$emit("input", [null, null]);
				this.$emit("change", [null, null]);
				this.showClose = false;
			}
		},

		handleKeydown(event) {
			const keyCode = event.keyCode;
			// ESC 关闭
			if (keyCode === 27) {
				this.handleClose();
				event.stopPropagation();
				event.preventDefault();
			}
			// Tab 键切换
			if (keyCode === 9) {
				if (this.startVisible || this.endVisible) {
					this.handleClose();
				}
			}
		},

		handleStartInput(value) {
			if (this.userInput) {
				this.userInput = [value, this.userInput[1]];
			} else {
				this.userInput = [value, null];
			}
			this.rangeInputErrorState.min = false;
		},

		handleEndInput(value) {
			if (this.userInput) {
				this.userInput = [this.userInput[0], value];
			} else {
				this.userInput = [null, value];
			}
			this.rangeInputErrorState.max = false;
		},

		handleStartChange() {
			const value = this.parseString(this.userInput && this.userInput[0]);
			if (value) {
				const newValue = [value, this.parsedValue[1]];
				const formattedValue = newValue.map((v) => this.formatToValue(v));
				this.$emit("input", formattedValue);
				this.$emit("change", formattedValue);
				this.userInput = null;
				this.rangeInputErrorState.min = false;
				if (this.startPicker) {
					this.startPicker.value = value;
				}
			} else if (this.userInput && this.userInput[0]) {
				this.rangeInputErrorState.min = true;
			}
		},

		handleEndChange() {
			const value = this.parseString(this.userInput && this.userInput[1]);
			if (value) {
				const newValue = [this.parsedValue[0], value];
				const formattedValue = newValue.map((v) => this.formatToValue(v));
				this.$emit("input", formattedValue);
				this.$emit("change", formattedValue);
				this.userInput = null;
				this.rangeInputErrorState.max = false;
				if (this.endPicker) {
					this.endPicker.value = value;
				}
			} else if (this.userInput && this.userInput[1]) {
				this.rangeInputErrorState.max = true;
			}
		},

		focus() {
			if (this.$refs.minInput) {
				const inputEl = this.$refs.minInput.$el ? this.$refs.minInput.$el.querySelector("input") : this.$refs.minInput;
				inputEl && inputEl.focus();
			}
		},

		blur() {
			if (this.$refs.minInput) {
				const inputEl = this.$refs.minInput.$el ? this.$refs.minInput.$el.querySelector("input") : this.$refs.minInput;
				inputEl && inputEl.blur();
			}
			if (this.$refs.maxInput) {
				const inputEl = this.$refs.maxInput.$el ? this.$refs.maxInput.$el.querySelector("input") : this.$refs.maxInput;
				inputEl && inputEl.blur();
			}
		},
	},
};
</script>
