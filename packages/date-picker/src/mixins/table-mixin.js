/**
 * @fileoverview 基础表格混入模块 
 * 
 * 实现模板方法模式，为所有表格组件提供通用逻辑
 * Implements Template Method Pattern, providing common logic for all table components
 * 
 * @module mixins/table-mixin
 */

import Locale from 'rowinself-ui/src/mixins/locale';
import { clearTime as _clearTime, isDate } from 'rowinself-ui/src/utils/date-util';
import { arrayFindIndex, arrayFind, coerceTruthyValueToArray } from 'rowinself-ui/src/utils/util';
import { hasClass } from 'rowinself-ui/src/utils/dom';
import { CELL_TYPES } from '../core/constants';

// ==================== 工具函数 / Utility Functions ====================

/** 
 * 获取日期时间戳（清除时分秒）
 * Get date timestamp (clear hours, minutes, seconds)
 */
export const getDateTimestamp = (time) => {
  if (typeof time === 'number' || typeof time === 'string') {
    return _clearTime(new Date(time)).getTime();
  }
  if (time instanceof Date) return _clearTime(time).getTime();
  return NaN;
};

/** 
 * 从数组中移除满足条件的元素
 * Remove element from array that matches predicate
 */
export const removeFromArray = (arr, pred) => {
  const idx = typeof pred === 'function' ? arrayFindIndex(arr, pred) : arr.indexOf(pred);
  return idx >= 0 ? [...arr.slice(0, idx), ...arr.slice(idx + 1)] : arr;
};

/**
 * 基础表格混入对象
 * Base table mixin object
 * 
 * 为所有表格组件提供通用逻辑
 * Provides common logic for all table components
 */
export default {
  mixins: [Locale],

  // ==================== 属性定义 / Props ====================
  props: {
    /** 当前显示日期 / Current display date */
    date: { type: Date, required: true },
    
    /** 选中的值 / Selected value */
    value: { type: [Date, String, Number, Array], default: null },
    
    /** 默认值 / Default value */
    defaultValue: {
      type: [Date, Array], 
      default: null,
      validator: v => v === null || isDate(v) || (Array.isArray(v) && v.every(isDate))
    },
    
    /** 选择模式 / Selection mode */
    selectionMode: { type: String, default: 'day' },
    
    /** 禁用日期函数 / Disabled date function */
    disabledDate: { type: Function, default: null },
    
    /** 单元格自定义类名 / Cell custom class name */
    cellClassName: { type: [Function, String, Object, Array], default: null },
    
    /** 范围选择最小日期 / Range selection min date */
    minDate: { type: [Date, String, Number], default: null },
    
    /** 范围选择最大日期 / Range selection max date */
    maxDate: { type: [Date, String, Number], default: null },
    
    /** 范围选择状态 / Range selection state */
    rangeState: {
      type: Object,
      default: () => ({ endDate: null, selecting: false })
    },
    
    /** 是否为范围选择器 / Whether it's a range picker */
    isRangePicker: { type: Boolean, default: false }
  },

  // ==================== 组件数据 / Data ====================
  data() {
    return {
      tableRows: [],      // 表格行数据缓存 / Table rows data cache
      lastRow: null,      // 上次鼠标所在行 / Last mouse row
      lastColumn: null    // 上次鼠标所在列 / Last mouse column
    };
  },

  // ==================== 计算属性 / Computed ====================
  computed: {
    /** 当前年份 / Current year */
    year() { return this.date.getFullYear(); },
    
    /** 当前月份 / Current month */
    month() { return this.date.getMonth(); },
    
    /** 是否正在选择范围 / Is selecting range */
    isSelecting() { return this.rangeState && this.rangeState.selecting; }
  },

  // ==================== 监听器 / Watchers ====================
  watch: {
    /** 监听范围结束日期变化 / Watch range end date change */
    'rangeState.endDate'(newVal) { 
      this.markRange(this.minDate, newVal); 
    },
    
    /** 监听最小日期变化 / Watch min date change */
    minDate(newVal, oldVal) {
      if (this.getTimestamp(newVal) !== this.getTimestamp(oldVal)) {
        this.markRange(this.minDate, this.maxDate);
      }
    },
    
    /** 监听最大日期变化 / Watch max date change */
    maxDate(newVal, oldVal) {
      if (this.getTimestamp(newVal) !== this.getTimestamp(oldVal)) {
        this.markRange(this.minDate, this.maxDate);
      }
    }
  },

  // ==================== 方法定义 / Methods ====================
  methods: {
    /** 
     * 获取时间戳（子类可覆盖）
     * Get timestamp (subclass can override)
     */
    getTimestamp(time) { return getDateTimestamp(time); },

    /** 
     * 获取单元格样式类（子类应覆盖）
     * Get cell classes (subclass should override)
     */
    getCellClasses(cell) {
      const classes = {};
      if (cell.disabled) classes['is-disabled'] = true;
      if (cell.selected) classes['is-current'] = true;
      if (cell.type === CELL_TYPES.TODAY) classes['is-today'] = true;
      if (cell.inRange) classes['is-in-range'] = true;
      if (cell.start) classes['is-start-date'] = true;
      if (cell.end) classes['is-end-date'] = true;
      return classes;
    },

    /** 
     * 处理单元格点击
     * Handle cell click
     */
    handleClick(event) {
      let target = event.target;
      while (target.tagName !== 'TD') {
        if (target.tagName === 'TABLE') return;
        target = target.parentNode;
      }
      if (hasClass(target, 'is-disabled')) return;
      const row = target.parentNode.rowIndex;
      const column = target.cellIndex;
      this.handleCellClick(row, column, target);
    },

    /** 
     * 处理单元格点击钩子（子类实现）
     * Handle cell click hook (subclass implementation)
     */
    handleCellClick(row, column, target) {},

    /** 
     * 处理鼠标移动（范围选择预览）
     * Handle mouse move (range selection preview)
     */
    handleMouseMove(event) {
      if (!this.isSelecting) return;
      let target = event.target;
      while (target.tagName !== 'TD') {
        if (target.tagName === 'TABLE') return;
        target = target.parentNode;
      }
      const row = target.parentNode.rowIndex;
      const column = target.cellIndex;
      if (row === this.lastRow && column === this.lastColumn) return;
      this.lastRow = row;
      this.lastColumn = column;
      if (hasClass(target, 'is-disabled')) return;
      this.handleRangeChange(row, column);
    },

    /** 
     * 处理范围变化钩子（子类实现）
     * Handle range change hook (subclass implementation)
     */
    handleRangeChange(row, column) {},

    /** 
     * 处理鼠标离开
     * Handle mouse leave
     */
    handleMouseLeave() { 
      this.lastRow = null; 
      this.lastColumn = null; 
    },

    /** 
     * 标记范围内的单元格（子类实现）
     * Mark cells in range (subclass implementation)
     */
    markRange(minDate, maxDate) {},

    // ==================== 工具方法 / Utility Methods ====================

    /** 
     * 判断日期是否匹配单元格（子类实现）
     * Check if date matches cell (subclass implementation)
     */
    cellMatchesDate(cell, date) { return false; },

    /** 
     * 将值转换为数组形式
     * Coerce value to array
     */
    coerceToArray(value) { return coerceTruthyValueToArray(value); },

    /** 
     * 从数组中查找元素
     * Find element in array
     */
    arrayFind(arr, predicate) { return arrayFind(arr, predicate); },

    /** 
     * 从数组中查找元素索引
     * Find element index in array
     */
    arrayFindIndex(arr, predicate) { return arrayFindIndex(arr, predicate); },

    /** 
     * 从数组中移除元素
     * Remove element from array
     */
    removeFromArray(arr, pred) { return removeFromArray(arr, pred); },

    /** 
     * 发送 pick 事件
     * Emit pick event
     */
    emitPick(value, keepVisible = false) { 
      this.$emit('pick', value, keepVisible); 
    },

    /** 
     * 发送范围变化事件
     * Emit change range event
     */
    emitChangeRange(rangeData) { 
      this.$emit('changerange', rangeData); 
    }
  }
};
