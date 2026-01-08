/**
 * @fileoverview 范围面板混入模块
 *
 * 为范围选择面板提供通用逻辑：左右面板管理、范围选择状态、联动模式
 * Provides common logic for range selection panels: left/right panel management, 
 * range selection state, link mode
 *
 * 设计模式：模板方法模式 - 定义算法骨架，子类实现特定步骤
 * Design Pattern: Template Method - Defines algorithm skeleton, subclasses implement specific steps
 *
 * @module mixins/range-panel-mixin
 */

import Locale from 'rowinself-ui/src/mixins/locale';
import { 
  isDate, prevYear, nextYear, prevMonth, nextMonth, 
  modifyTime, modifyWithTimeString, formatDate, modifyDate 
} from 'rowinself-ui/src/utils/date-util';

/**
 * 计算默认值工具函数
 * Calculate default value utility function
 * 
 * @param {*} defaultValue - 默认值 / Default value
 * @param {Function} getNextPeriod - 获取下一周期函数 / Get next period function
 * @returns {Array} 包含两个日期的数组 / Array with two dates
 */
export const calcDefaultValue = (defaultValue, getNextPeriod = nextYear) => {
  if (Array.isArray(defaultValue)) {
    return [new Date(defaultValue[0]), new Date(defaultValue[1])];
  } else if (defaultValue) {
    return [new Date(defaultValue), getNextPeriod(new Date(defaultValue))];
  }
  return [new Date(), getNextPeriod(new Date())];
};

/**
 * 范围面板混入对象
 * Range panel mixin object
 */
export default {
  mixins: [Locale],

  // ==================== 属性定义 / Props ====================
  props: {
    /** 是否取消联动 / Whether to unlink panels */
    unlinkPanels: { type: Boolean, default: false },
    
    /** 禁用日期函数 / Disabled date function */
    disabledDate: { type: Function, default: null },
    
    /** 快捷选项 / Shortcuts */
    shortcuts: { type: [Array, String], default: '' },
    
    /** 日期格式 / Date format */
    format: { type: String, default: '' },
    
    /** 箭头控制 / Arrow control */
    arrowControl: { type: Boolean, default: false }
  },

  // ==================== 数据 / Data ====================
  data() {
    return {
      popperClass: '',                               // 弹出层类名 / Popper class name
      value: [],                                     // 选中的值 / Selected value
      defaultValue: null,                            // 默认值 / Default value
      defaultTime: null,                             // 默认时间 / Default time
      visible: '',                                   // 可见性 / Visibility
      leftDate: new Date(),                          // 左面板日期 / Left panel date
      rightDate: nextYear(new Date()),               // 右面板日期（子类可覆盖）/ Right panel date
      minDate: '',                                   // 范围起始 / Range start
      maxDate: '',                                   // 范围结束 / Range end
      rangeState: { endDate: null, selecting: false, row: null, column: null },
      focusedInputIndex: 0,                          // 当前聚焦的输入框索引 / Focused input index
      isReverseSelecting: false                      // 是否反向选择 / Is reverse selecting
    };
  },

  // ==================== 计算属性 / Computed ====================
  computed: {
    /** 确认按钮禁用状态 / Confirm button disabled state */
    btnDisabled() {
      return !(this.minDate && this.maxDate && !this.rangeState.selecting && 
        this.isValidValue([this.minDate, this.maxDate]));
    },
    
    /** 左侧年份 / Left year */
    leftYear() { return this.leftDate.getFullYear(); },
    
    /** 右侧年份（子类可覆盖）/ Right year (subclass can override) */
    rightYear() {
      return this.rightDate.getFullYear() === this.leftYear
        ? this.leftYear + 1
        : this.rightDate.getFullYear();
    },
    
    /** 左侧标签 / Left label */
    leftLabel() { return this.leftYear + ' ' + this.t('el.datepicker.year'); },
    
    /** 右侧标签 / Right label */
    rightLabel() { return this.rightYear + ' ' + this.t('el.datepicker.year'); },
    
    /** 是否启用年份箭头 / Whether to enable year arrow */
    enableYearArrow() { return this.unlinkPanels && this.rightYear > this.leftYear + 1; },
    
    /** 左侧年份选项 / Left year options */
    leftYearOptions() {
      const options = [];
      for (let i = this.leftYear - 10; i <= this.leftYear + 10; i++) options.push(i);
      return options;
    },
    
    /** 右侧年份选项 / Right year options */
    rightYearOptions() {
      const options = [];
      for (let i = this.rightYear - 10; i <= this.rightYear + 10; i++) options.push(i);
      return options;
    },
    
    /** 月份选项 / Month options */
    monthOptions() {
      return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => ({
        value: i - 1,
        label: this.t(`el.datepicker.month${i}`)
      }));
    },
    
    // 供子类使用的扩展计算属性
    // Extended computed properties for subclasses
    leftMonth() { return this.leftDate.getMonth(); },
    leftMonthDate() { return this.leftDate.getDate(); },
    rightMonth() { return this.rightDate.getMonth(); },
    rightMonthDate() { return this.rightDate.getDate(); }
  },

  // ==================== 监听器 / Watchers ====================
  watch: {
    /** 监听值变化 / Watch value change */
    value(newVal) {
      if (!newVal) {
        this.minDate = null;
        this.maxDate = null;
      } else if (Array.isArray(newVal)) {
        this.minDate = isDate(newVal[0]) ? new Date(newVal[0]) : null;
        this.maxDate = isDate(newVal[1]) ? new Date(newVal[1]) : null;
        this.onValueChange(newVal);
      }
    },
    
    /** 监听默认值变化 / Watch default value change */
    defaultValue(val) {
      if (!Array.isArray(this.value)) {
        this.onDefaultValueChange(val);
      }
    }
  },

  // ==================== 方法 / Methods ====================
  methods: {
    // ==================== 模板方法钩子（子类可覆盖）====================
    // Template method hooks (subclasses can override)
    
    /** 获取下一周期函数（子类覆盖）/ Get next period function */
    getNextPeriod() { return nextYear; },
    
    /** 值变化处理（子类覆盖）/ Value change handler */
    onValueChange(newVal) {
      if (this.minDate) {
        this.leftDate = this.minDate;
        if (this.unlinkPanels && this.maxDate) {
          const minDateYear = this.minDate.getFullYear();
          const maxDateYear = this.maxDate.getFullYear();
          this.rightDate = minDateYear === maxDateYear 
            ? this.getNextPeriod()(this.maxDate) 
            : this.maxDate;
        } else {
          this.rightDate = this.getNextPeriod()(this.leftDate);
        }
      } else {
        this.leftDate = calcDefaultValue(this.defaultValue, this.getNextPeriod())[0];
        this.rightDate = this.getNextPeriod()(this.leftDate);
      }
    },
    
    /** 默认值变化处理（子类覆盖）/ Default value change handler */
    onDefaultValueChange(val) {
      const [left, right] = calcDefaultValue(val, this.getNextPeriod());
      this.leftDate = left;
      this.rightDate = val && val[1] && left.getFullYear() !== right.getFullYear() && this.unlinkPanels
        ? right
        : this.getNextPeriod()(this.leftDate);
    },
    
    /** 获取格式化字符串（子类覆盖）/ Get format string */
    getFormat() { 
      return this.format || (this.$parent && this.$parent.format) || 'yyyy'; 
    },

    // ==================== 通用方法 / Common Methods ====================
    
    /** 处理清除 / Handle clear */
    handleClear() {
      this.minDate = null;
      this.maxDate = null;
      this.leftDate = calcDefaultValue(this.defaultValue, this.getNextPeriod())[0];
      this.rightDate = this.getNextPeriod()(this.leftDate);
      this.$emit('pick', null);
    },

    /** 处理范围变化（悬停预览）/ Handle range change (hover preview) */
    handleChangeRange(val) {
      this.minDate = val.minDate;
      this.maxDate = val.maxDate;
      this.rangeState = val.rangeState;
      this.emitInputPreview();
    },

    /** 处理范围选择 / Handle range pick */
    handleRangePick(val, close = true) {
      const defaultTime = this.defaultTime || [];
      const minDate = modifyWithTimeString(val.minDate, defaultTime[0]);
      const maxDate = modifyWithTimeString(val.maxDate, defaultTime[1]);
      
      if (this.maxDate === maxDate && this.minDate === minDate) return;
      this.onPick && this.onPick(val);

      // 处理反向选择逻辑 / Handle reverse selection logic
      const isNewSelection = !this.minDate || (this.minDate && this.maxDate);
      if (isNewSelection && this.focusedInputIndex === 1) {
        this.isReverseSelecting = true;
        this.minDate = minDate;
        this.maxDate = null;
        this.$emit('pick-end-date');
        this.emitInputPreview();
        return;
      }
      this.isReverseSelecting = false;

      this.maxDate = maxDate;
      this.minDate = minDate;

      if (this.minDate && !this.maxDate) {
        this.$emit('pick-start-date');
      }
      this.emitInputPreview();

      // Chromium 55-57 兼容性处理
      // Chromium 55-57 compatibility
      setTimeout(() => {
        this.maxDate = maxDate;
        this.minDate = minDate;
      }, 10);
      
      if (!close) return;
      this.handleConfirm();
    },

    /** 发送输入预览 / Emit input preview */
    emitInputPreview() {
      if (!this.rangeState || !this.rangeState.endDate) {
        this.$emit('preview', null);
        return;
      }
      
      const endDate = this.rangeState.endDate;
      const format = this.getFormat();
      const formatEndDate = formatDate(endDate, format);
      const formatMinDate = this.minDate ? formatDate(this.minDate, format) : '';

      // 新选择状态：显示单个预览
      // New selection state: show single preview
      if (!this.minDate || (this.minDate && this.maxDate)) {
        this.$emit('preview', this.focusedInputIndex === 1
          ? { min: '', max: formatEndDate, minIsPreview: false, maxIsPreview: true }
          : { min: formatEndDate, max: '', minIsPreview: true, maxIsPreview: false }
        );
        return;
      }

      // 已有开始日期：显示范围预览
      // Has start date: show range preview
      if (this.minDate && !this.maxDate) {
        this.$emit('preview', this.isReverseSelecting
          ? { min: formatEndDate, max: formatMinDate, minIsPreview: true, maxIsPreview: false }
          : { min: formatMinDate, max: formatEndDate, minIsPreview: false, maxIsPreview: true }
        );
      }
    },

    /** 处理快捷选项点击 / Handle shortcut click */
    handleShortcutClick(shortcut) {
      if (shortcut.onClick) shortcut.onClick(this);
    },

    /** 确认选择 / Confirm selection */
    handleConfirm(visible = false) {
      if (this.isValidValue([this.minDate, this.maxDate])) {
        this.$emit('pick', [this.minDate, this.maxDate], visible);
      }
    },

    /** 验证值是否有效 / Validate value */
    isValidValue(value) {
      return Array.isArray(value) && value[0] && value[1] &&
        isDate(value[0]) && isDate(value[1]) &&
        value[0].getTime() <= value[1].getTime() &&
        (typeof this.disabledDate === 'function' 
          ? !this.disabledDate(value[0]) && !this.disabledDate(value[1]) 
          : true);
    },

    /** 重置视图 / Reset view */
    resetView() {
      this.minDate = this.value && isDate(this.value[0]) ? new Date(this.value[0]) : null;
      this.maxDate = this.value && isDate(this.value[1]) ? new Date(this.value[1]) : null;
    },

    // ==================== 面板导航方法 / Panel Navigation Methods ====================
    
    /** 左面板上一年 / Left panel previous year */
    leftPrevYear() {
      this.leftDate = prevYear(this.leftDate);
      if (!this.unlinkPanels) this.rightDate = prevYear(this.rightDate);
    },
    
    /** 右面板下一年 / Right panel next year */
    rightNextYear() {
      if (!this.unlinkPanels) this.leftDate = nextYear(this.leftDate);
      this.rightDate = nextYear(this.rightDate);
    },
    
    /** 左面板下一年（解耦模式）/ Left panel next year (unlinked mode) */
    leftNextYear() { this.leftDate = nextYear(this.leftDate); },
    
    /** 右面板上一年（解耦模式）/ Right panel previous year (unlinked mode) */
    rightPrevYear() { this.rightDate = prevYear(this.rightDate); },
    
    /** 处理左侧年份变化 / Handle left year change */
    handleLeftYearChange(year) {
      this.leftDate = modifyDate(this.leftDate, year, this.leftMonth, this.leftMonthDate);
    },
    
    /** 处理右侧年份变化 / Handle right year change */
    handleRightYearChange(year) {
      this.rightDate = modifyDate(this.rightDate, year, this.rightMonth, this.rightMonthDate);
    }
  }
};
