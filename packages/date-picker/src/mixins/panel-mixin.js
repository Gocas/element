/**
 * @fileoverview 面板基础混入模块 
 * 
 * 实现模板方法模式，为所有面板组件提供通用逻辑
 * Implements Template Method Pattern, providing common logic for all panel components
 * 
 * @module mixins/panel-mixin
 */

import Locale from 'rowinself-ui/src/mixins/locale';
import { isDate, prevYear, nextYear, prevMonth, nextMonth, changeYearMonthAndClampDate } from 'rowinself-ui/src/utils/date-util';

/**
 * 面板基础混入对象 
 * Panel base mixin object
 */
export default {
  mixins: [Locale],

  // ==================== 属性定义 / Props ====================
  props: {
    /** 面板是否可见 / Panel visibility */
    visible: { type: Boolean, default: false },
    
    /** 关联的日期 / Linked date */
    linkedDate: { type: Date, default: null },
    
    /** 选中的值 / Selected value */
    value: { type: [Date, Array, String], default: null },
    
    /** 默认值 / Default value */
    defaultValue: { type: [Date, Array], default: null },
    
    /** 禁用日期函数 / Disabled date function */
    disabledDate: { type: Function, default: null },
    
    /** 选择模式 / Selection mode */
    selectionMode: { type: String, default: 'day' },
    
    /** 快捷选项 / Shortcuts */
    shortcuts: { type: Array, default: null }
  },

  // ==================== 组件数据 / Data ====================
  data () {
    return {
      date: new Date(),     // 当前显示日期 / Current display date
      popperClass: ''       // 弹出层类名 / Popper class name
    };
  },

  // ==================== 计算属性 / Computed ====================
  computed: {
    /** 当前年份 / Current year */
    year () { return this.date.getFullYear(); },
    
    /** 当前月份 / Current month */
    month () { return this.date.getMonth(); },
    
    /** 年份标签 / Year label */
    yearLabel () { return this.year + ' ' + this.t('el.datepicker.year'); },
    
    /** 当前年份（可写）/ Current year (writable) */
    currentYear: {
      get () { return this.date.getFullYear(); },
      set (val) {
        const year = Number(val);
        if (isNaN(year)) return;
        const newDate = changeYearMonthAndClampDate(this.date, year, this.month);
        this.date = newDate;
        this.$emit('update:date', newDate);
      }
    },
    
    /** 当前月份（可写）/ Current month (writable) */
    currentMonth: {
      get () { return this.date.getMonth(); },
      set (val) {
        const month = Number(val);
        if (isNaN(month)) return;
        const newDate = changeYearMonthAndClampDate(this.date, this.year, month);
        this.date = newDate;
        this.$emit('update:date', newDate);
      }
    },
    
    /** 年份选项 / Year options */
    yearOptions () {
      const currentYear = this.date.getFullYear();
      const options = [];
      for (let i = currentYear - 50; i <= currentYear + 5; i++) options.push(i);
      return options;
    },
    
    /** 月份选项 / Month options */
    monthOptions () {
      const options = [];
      for (let i = 0; i < 12; i++) {
        options.push({ value: i, label: this.t(`el.datepicker.month${i + 1}`) });
      }
      return options;
    }
  },

  // ==================== 监听器 / Watchers ====================
  watch: {
    /** 监听关联日期变化 / Watch linked date */
    linkedDate (val) { if (val) this.date = new Date(val); },
    
    /** 监听值变化 / Watch value change */
    value (val) { this.onValueChange(val); },
    
    /** 监听默认值变化 / Watch default value change */
    defaultValue (val) {
      if (!isDate(this.value)) this.date = val ? new Date(val) : new Date();
    }
  },

  // ==================== 方法定义 / Methods ====================
  methods: {
    /** 面板进入动画完成 / Panel enter transition complete */
    handleEnter () { },
    
    /** 面板离开动画完成 / Panel leave transition complete */
    handleLeave () { this.$emit('dodestroy'); },
    
    /** 值变化处理钩子 / Value change handler hook */
    onValueChange (val) {
      this.date = isDate(val) ? new Date(val) : this.getDefaultValue();
    },

    /** 获取默认值 / Get default value */
    getDefaultValue () {
      return this.defaultValue ? new Date(this.defaultValue) : new Date();
    },
    
    /** 切换到上一年 / Switch to previous year */
    handlePrevYear (step = 1) {
      const newDate = prevYear(this.date, step);
      this.date = newDate;
      this.$emit('update:date', newDate);
    },

    /** 切换到下一年 / Switch to next year */
    handleNextYear (step = 1) {
      const newDate = nextYear(this.date, step);
      this.date = newDate;
      this.$emit('update:date', newDate);
    },

    /** 切换到上一月 / Switch to previous month */
    handlePrevMonth () {
      const newDate = prevMonth(this.date);
      this.date = newDate;
      this.$emit('update:date', newDate);
    },

    /** 切换到下一月 / Switch to next month */
    handleNextMonth () {
      const newDate = nextMonth(this.date);
      this.date = newDate;
      this.$emit('update:date', newDate);
    },

    /** 处理快捷选项点击 / Handle shortcut click */
    handleShortcutClick (shortcut) {
      if (shortcut.onClick) shortcut.onClick(this);
    },

    /** 处理选择 / Handle pick */
    handlePick (value, visible = false) { 
      this.$emit('pick', value, visible); 
    },

    /** 确认选择 / Confirm selection */
    handleConfirm () { 
      this.$emit('pick', this.value, false); 
    },

    /** 清除选择 / Clear selection */
    handleClear () {
      this.date = this.getDefaultValue();
      this.$emit('pick', null);
    },

    /** 判断是否为有效日期 / Check if valid date */
    isDate (val) { return isDate(val); },

    /** 重置视图（子类实现）/ Reset view (subclass implementation) */
    resetView () { }
  }
};
