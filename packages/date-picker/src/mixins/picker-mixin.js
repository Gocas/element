/**
 * @fileoverview 日期选择器核心混入 / Date Picker Core Mixin
 * 
 * 提供：弹出层管理、值解析/格式化、输入事件处理、面板管理
 * Provides: popup management, value parsing/formatting, input handling, panel management
 * 
 * 重构说明：
 * - 从 core 模块导入常量和工具函数，避免重复定义
 * - 使用统一的格式化/解析策略
 * 
 * @module mixins/picker-mixin
 */

import Vue from 'vue';
import Clickoutside from 'rowinself-ui/src/utils/clickoutside';
import { formatDate, parseDate, isDateObject, getWeekNumber } from 'rowinself-ui/src/utils/date-util';
import Popper from 'rowinself-ui/src/utils/vue-popper';
import Emitter from 'rowinself-ui/src/mixins/emitter';
import merge from 'rowinself-ui/src/utils/merge';

// 从核心模块导入常量和工具
// Import constants and utilities from core module
import { DEFAULT_FORMATS, HAVE_TRIGGER_TYPES, PLACEMENT_MAP } from '../core/constants';
import { valueEquals } from '../core/utils';

// ==================== 格式化与解析 / Formatting & Parsing ====================

/** 基础日期格式化器 / Basic date formatter */
export const DATE_FORMATTER = (value, format) => 
  format === 'timestamp' ? value.getTime() : formatDate(value, format);

/** 基础日期解析器 / Basic date parser */
export const DATE_PARSER = (text, format) => 
  format === 'timestamp' ? new Date(Number(text)) : parseDate(text, format);

/** 周格式化器 / Week formatter */
export const WEEK_FORMATTER = (value, format) => {
  let week = getWeekNumber(value);
  const trueDate = new Date(value);
  if (week === 1 && value.getMonth() === 11) {
    trueDate.setHours(0, 0, 0, 0);
    trueDate.setDate(trueDate.getDate() + 3 - (trueDate.getDay() + 6) % 7);
  }
  let date = formatDate(trueDate, format);
  return /WW/.test(date) 
    ? date.replace(/WW/, week < 10 ? '0' + week : week) 
    : date.replace(/W/, week);
};

/** 范围格式化器 / Range formatter */
export const RANGE_FORMATTER = (value, format) => {
  if (Array.isArray(value) && value.length === 2 && value[0] && value[1]) {
    return [DATE_FORMATTER(value[0], format), DATE_FORMATTER(value[1], format)];
  }
  return '';
};

/** 周范围格式化器 / Week range formatter */
const RANGE_WEEK_FORMATTER = (value, format) => {
  if (Array.isArray(value) && value.length === 2 && value[0] && value[1]) {
    return [WEEK_FORMATTER(value[0], format), WEEK_FORMATTER(value[1], format)];
  }
  return '';
};

/** 范围解析器 / Range parser */
export const RANGE_PARSER = (array, format, separator) => {
  if (!Array.isArray(array)) array = array.split(separator);
  return array.length === 2 
    ? [DATE_PARSER(array[0], format), DATE_PARSER(array[1], format)] 
    : [];
};

/** 多值格式化器 / Multiple values formatter */
const MULTI_FORMATTER = (value, format) => value.map(date => DATE_FORMATTER(date, format));

/** 多值解析器 / Multiple values parser */
const MULTI_PARSER = (value, format) => 
  (typeof value === 'string' ? value.split(', ') : value)
    .map(date => date instanceof Date ? date : DATE_PARSER(date, format));

/** 类型解析器映射 / Type resolver mapping */
export const TYPE_VALUE_RESOLVER_MAP = {
  default: { formatter: v => v ? '' + v : '', parser: t => t === undefined || t === '' ? null : t },
  week: { formatter: WEEK_FORMATTER, parser: DATE_PARSER },
  date: { formatter: DATE_FORMATTER, parser: DATE_PARSER },
  datetime: { formatter: DATE_FORMATTER, parser: DATE_PARSER },
  daterange: { formatter: RANGE_FORMATTER, parser: RANGE_PARSER },
  monthrange: { formatter: RANGE_FORMATTER, parser: RANGE_PARSER },
  datetimerange: { formatter: RANGE_FORMATTER, parser: RANGE_PARSER },
  timerange: { formatter: RANGE_FORMATTER, parser: RANGE_PARSER },
  weekrange: { formatter: RANGE_WEEK_FORMATTER, parser: RANGE_PARSER },
  yearrange: { formatter: RANGE_FORMATTER, parser: RANGE_PARSER },
  quarterrange: { formatter: RANGE_FORMATTER, parser: RANGE_PARSER },
  time: { formatter: DATE_FORMATTER, parser: DATE_PARSER },
  month: { formatter: DATE_FORMATTER, parser: DATE_PARSER },
  year: { formatter: DATE_FORMATTER, parser: DATE_PARSER },
  quarter: { formatter: DATE_FORMATTER, parser: DATE_PARSER },
  dates: { formatter: MULTI_FORMATTER, parser: MULTI_PARSER },
  months: { formatter: MULTI_FORMATTER, parser: MULTI_PARSER },
  years: { formatter: MULTI_FORMATTER, parser: MULTI_PARSER }
};

/** 解析值 / Parse value */
export const parseAsFormatAndType = (value, customFormat, type, rangeSeparator = '-') => {
  if (!value) return null;
  const parser = (TYPE_VALUE_RESOLVER_MAP[type] || TYPE_VALUE_RESOLVER_MAP.default).parser;
  return parser(value, customFormat || DEFAULT_FORMATS[type], rangeSeparator);
};

/** 格式化值 / Format value */
export const formatAsFormatAndType = (value, customFormat, type) => {
  if (!value) return null;
  const formatter = (TYPE_VALUE_RESOLVER_MAP[type] || TYPE_VALUE_RESOLVER_MAP.default).formatter;
  return formatter(value, customFormat || DEFAULT_FORMATS[type]);
};

// ==================== 辅助函数 / Helper Functions ====================

const isString = val => typeof val === 'string' || val instanceof String;
const validator = val => val === null || val === undefined || isString(val) || 
  (Array.isArray(val) && val.length === 2 && val.every(isString));

// ==================== Popper 配置 / Popper Config ====================

const NewPopper = {
  props: { 
    appendToBody: Popper.props.appendToBody, 
    offset: Popper.props.offset, 
    boundariesPadding: Popper.props.boundariesPadding, 
    arrowOffset: Popper.props.arrowOffset, 
    transformOrigin: Popper.props.transformOrigin 
  },
  methods: Popper.methods,
  data() { return merge({ visibleArrow: true }, Popper.data); },
  beforeDestroy: Popper.beforeDestroy
};

// ==================== 混入导出 / Mixin Export ====================

export default {
  mixins: [Emitter, NewPopper],
  inject: { elForm: { default: '' }, elFormItem: { default: '' } },
  directives: { Clickoutside },

  props: {
    size: String, 
    format: String, 
    valueFormat: String, 
    readonly: Boolean,
    placeholder: String, 
    startPlaceholder: String, 
    endPlaceholder: String,
    prefixIcon: String, 
    clearIcon: { type: String, default: 'el-icon-circle-close' },
    name: { default: '', validator }, 
    disabled: Boolean,
    clearable: { type: Boolean, default: true }, 
    id: { default: '', validator },
    popperClass: String, 
    editable: { type: Boolean, default: true },
    align: { type: String, default: 'left' },
    value: { type: [Date, Array, String, Number], default: null },
    defaultValue: { type: [Date, Array, String, Number], default: null },
    defaultTime: { type: [String, Array], default: '' },
    rangeSeparator: { type: String, default: '-' },
    pickerOptions: { type: Object, default: () => ({}) },
    unlinkPanels: Boolean, 
    validateEvent: { type: Boolean, default: true }
  },

  data() {
    return {
      pickerVisible: false, 
      showClose: false, 
      userInput: null,
      valueOnOpen: null, 
      valueOnOpenParsed: null, 
      unwatchPickerOptions: null,
      rangePreview: null, 
      inputError: false, 
      cancelPending: false,
      rangeInputErrorState: { min: false, max: false }
    };
  },

  computed: {
    actualType() { return this.type; },
    ranged() { return this.actualType.indexOf('range') > -1; },
    reference() { const ref = this.$refs.reference; return ref.$el || ref; },
    refInput() { return this.reference ? [].slice.call(this.reference.querySelectorAll('input')) : []; },
    valueIsEmpty() {
      const val = this.value;
      if (Array.isArray(val)) return !val.some(v => v);
      return !val;
    },
    triggerClass() { 
      return this.prefixIcon || (this.actualType.indexOf('time') !== -1 ? 'el-icon-time' : 'el-icon-date'); 
    },
    selectionMode() {
      const map = { 
        week: 'week', month: 'month', year: 'year', dates: 'dates', 
        quarter: 'quarter', months: 'months', years: 'years' 
      };
      return map[this.actualType] || 'day';
    },
    haveTrigger() { 
      return typeof this.showTrigger !== 'undefined' 
        ? this.showTrigger 
        : HAVE_TRIGGER_TYPES.indexOf(this.actualType) !== -1; 
    },
    displayValue() {
      // 范围预览模式
      if (this.ranged && this.rangePreview && this.pickerVisible && this.userInput === null) {
        const min = this.rangePreview.min instanceof Date 
          ? this.formatToString(this.rangePreview.min) 
          : (this.rangePreview.min || '');
        const max = this.rangePreview.max instanceof Date 
          ? this.formatToString(this.rangePreview.max) 
          : (this.rangePreview.max || '');
        return [min, max];
      }
      
      const formatted = formatAsFormatAndType(this.parsedValue, this.format, this.actualType, this.rangeSeparator);
      
      if (Array.isArray(this.userInput)) {
        return [
          this.userInput[0] || (formatted && formatted[0]) || '', 
          this.userInput[1] || (formatted && formatted[1]) || ''
        ];
      }
      if (this.userInput !== null) return this.userInput;
      if (formatted) {
        return ['dates', 'years', 'months'].includes(this.actualType) 
          ? formatted.join(', ') 
          : formatted;
      }
      return '';
    },
    parsedValue() {
      if (!this.value) return this.value;
      if (this.actualType === 'time-select') return this.value;
      const valueIsDateObject = isDateObject(this.value) || 
        (Array.isArray(this.value) && this.value.every(isDateObject));
      if (valueIsDateObject) return this.value;
      if (this.valueFormat) {
        return parseAsFormatAndType(this.value, this.valueFormat, this.actualType, this.rangeSeparator) || this.value;
      }
      return Array.isArray(this.value) 
        ? this.value.map(val => new Date(val)) 
        : new Date(this.value);
    },
    rangeInputError() { return this.rangeInputErrorState.min || this.rangeInputErrorState.max; },
    _elFormItemSize() { return (this.elFormItem || {}).elFormItemSize; },
    pickerSize() { return this.size || this._elFormItemSize || (this.$ELEMENT || {}).size; },
    pickerDisabled() { return this.disabled || (this.elForm || {}).disabled; },
    firstInputId() { 
      const id = this.ranged ? (this.id && this.id[0]) : this.id; 
      return id ? { id } : {}; 
    },
    secondInputId() { 
      const id = this.ranged ? (this.id && this.id[1]) : null; 
      return id ? { id } : {}; 
    }
  },

  watch: {
    pickerVisible(val) {
      if (this.readonly || this.pickerDisabled) return;
      if (val) {
        this.showPicker();
        this.valueOnOpen = Array.isArray(this.value) ? [...this.value] : this.value;
        this.valueOnOpenParsed = Array.isArray(this.parsedValue) ? [...this.parsedValue] : this.parsedValue;
      } else {
        this.hidePicker();
        if (!this.cancelPending) this.emitChange(this.value);
        this.cancelPending = false;
        this.userInput = null; 
        this.rangePreview = null; 
        this.inputError = false;
        this.rangeInputErrorState = { min: false, max: false };
        if (this.validateEvent) this.dispatch('ElFormItem', 'el.form.blur');
        this.$emit('blur', this); 
        this.blur();
      }
    },
    parsedValue: { 
      immediate: true, 
      handler(val) { if (this.picker) this.picker.value = val; } 
    },
    defaultValue(val) { if (this.picker) this.picker.defaultValue = val; },
    value(val, oldVal) { 
      if (!valueEquals(val, oldVal) && !this.pickerVisible && this.validateEvent) {
        this.dispatch('ElFormItem', 'el.form.change', val); 
      }
    }
  },

  created() {
    this.popperOptions = { boundariesPadding: 0, gpuAcceleration: false };
    this.placement = PLACEMENT_MAP[this.align] || PLACEMENT_MAP.left;
    this.$on('fieldReset', this.handleFieldReset);
  },

  methods: {
    focus() { this.ranged ? this.handleFocus() : this.$refs.reference.focus(); },
    blur() { this.refInput.forEach(input => input.blur()); },
    
    parseValue(value) {
      const isParsed = isDateObject(value) || (Array.isArray(value) && value.every(isDateObject));
      return (this.valueFormat && !isParsed) 
        ? parseAsFormatAndType(value, this.valueFormat, this.actualType, this.rangeSeparator) || value 
        : value;
    },
    formatToValue(date) {
      const isFormattable = isDateObject(date) || (Array.isArray(date) && date.every(isDateObject));
      return (this.valueFormat && isFormattable) 
        ? formatAsFormatAndType(date, this.valueFormat, this.actualType, this.rangeSeparator) 
        : date;
    },
    parseString(value) {
      const type = Array.isArray(value) ? this.actualType : this.actualType.replace('range', '');
      return parseAsFormatAndType(value, this.format, type);
    },
    formatToString(value) {
      const type = Array.isArray(value) ? this.actualType : this.actualType.replace('range', '');
      return formatAsFormatAndType(value, this.format, type);
    },

    handleMouseEnter() { 
      if (!this.readonly && !this.pickerDisabled && !this.valueIsEmpty && this.clearable) {
        this.showClose = true; 
      }
    },
    
    handleChange() {
      if (this.userInput) {
        const value = this.parseString(this.displayValue);
        if (value) { 
          this.picker.value = value; 
          if (this.isValidValue(value)) { 
            this.emitInput(value); 
            this.userInput = null; 
            this.inputError = false; 
          } 
        } else {
          this.inputError = true;
        }
      }
      if (this.userInput === '') { 
        this.emitInput(null); 
        this.emitChange(null); 
        this.userInput = null; 
        this.inputError = false; 
      }
    },

    handleStartInput(e) { 
      this.userInput = this.userInput 
        ? [e.target.value, this.userInput[1]] 
        : [e.target.value, null]; 
      this.rangeInputErrorState.min = false; 
    },
    handleEndInput(e) { 
      this.userInput = this.userInput 
        ? [this.userInput[0], e.target.value] 
        : [null, e.target.value]; 
      this.rangeInputErrorState.max = false; 
    },
    
    handleStartChange() {
      const value = this.parseString(this.userInput && this.userInput[0]);
      if (value) {
        this.userInput = [this.formatToString(value), this.displayValue[1]];
        const newValue = [value, this.picker.value && this.picker.value[1]];
        this.picker.value = newValue;
        if (this.isValidValue(newValue)) { 
          this.emitInput(newValue); 
          this.userInput = null; 
        }
        this.rangeInputErrorState.min = false;
      } else if (this.userInput && this.userInput[0]) {
        this.rangeInputErrorState.min = true;
      }
    },
    
    handleEndChange() {
      const value = this.parseString(this.userInput && this.userInput[1]);
      if (value) {
        this.userInput = [this.displayValue[0], this.formatToString(value)];
        const newValue = [this.picker.value && this.picker.value[0], value];
        this.picker.value = newValue;
        if (this.isValidValue(newValue)) { 
          this.emitInput(newValue); 
          this.userInput = null; 
        }
        this.rangeInputErrorState.max = false;
      } else if (this.userInput && this.userInput[1]) {
        this.rangeInputErrorState.max = true;
      }
    },

    handleClickIcon(e) {
      if (this.readonly || this.pickerDisabled) return;
      if (this.showClose) {
        this.valueOnOpen = this.value; 
        e.stopPropagation();
        this.emitInput(null); 
        this.emitChange(null); 
        this.showClose = false;
        if (this.picker && typeof this.picker.handleClear === 'function') {
          this.picker.handleClear();
        }
      } else {
        this.pickerVisible = !this.pickerVisible;
      }
    },

    handleClose() {
      if (!this.pickerVisible) return;
      this.pickerVisible = false;
      if (['dates', 'years', 'months'].includes(this.actualType)) {
        const oldValue = parseAsFormatAndType(
          this.valueOnOpen, this.valueFormat, this.actualType, this.rangeSeparator
        ) || this.valueOnOpen;
        this.emitInput(oldValue);
      }
    },

    handleFieldReset(initialValue) { 
      this.userInput = initialValue === '' ? null : initialValue; 
    },
    handleFocus() { 
      if (HAVE_TRIGGER_TYPES.indexOf(this.actualType) !== -1 && !this.pickerVisible) {
        this.pickerVisible = true; 
      }
      this.$emit('focus', this); 
    },
    handleRangeClick() { 
      if (HAVE_TRIGGER_TYPES.indexOf(this.actualType) !== -1 && !this.pickerVisible) {
        this.pickerVisible = true; 
      }
      this.$emit('focus', this); 
    },

    handleKeydown(e) {
      const keyCode = e.keyCode;
      
      // ESC - 取消选择
      if (keyCode === 27) {
        if (this.pickerVisible) {
          this.cancelPending = true; 
          this.rangePreview = null; 
          this.userInput = null;
          if (this.valueOnOpenParsed !== null || this.valueOnOpen === null) {
            this.emitInput(this.valueOnOpenParsed);
          }
          this.pickerVisible = false;
        }
        e.stopPropagation(); 
        e.preventDefault(); 
        return;
      }
      
      // Tab - 切换焦点
      if (keyCode === 9) {
        if (!this.ranged) { 
          this.handleChange(); 
          this.pickerVisible = this.picker.visible = false; 
          this.blur(); 
          e.stopPropagation(); 
        } else {
          setTimeout(() => { 
            if (this.refInput.indexOf(document.activeElement) === -1) { 
              this.pickerVisible = false; 
              this.blur(); 
              e.stopPropagation(); 
            } 
          }, 0);
        }
        return;
      }
      
      // Enter - 确认选择
      if (keyCode === 13) {
        if (!this.pickerVisible) { 
          this.pickerVisible = true; 
          e.stopPropagation(); 
          e.preventDefault(); 
          return; 
        }
        if (this.userInput) {
          if (this.userInput === '' || this.isValidValue(this.parseString(this.displayValue))) {
            this.handleChange(); 
            this.pickerVisible = this.picker.visible = false; 
            this.blur();
          }
          e.stopPropagation(); 
          return;
        }
        if (this.picker && this.picker.handleKeydown) {
          this.picker.handleKeydown(e);
        }
        e.stopPropagation(); 
        e.preventDefault(); 
        return;
      }
      
      if (this.userInput) { 
        e.stopPropagation(); 
        return; 
      }
      if (this.picker && this.picker.handleKeydown) {
        this.picker.handleKeydown(e);
      }
    },

    hidePicker() { 
      if (this.picker) { 
        this.picker.resetView && this.picker.resetView(); 
        this.pickerVisible = this.picker.visible = false; 
        this.destroyPopper(); 
      } 
    },
    
    showPicker() {
      if (this.$isServer) return;
      if (!this.picker) this.mountPicker();
      this.pickerVisible = this.picker.visible = true;
      this.updatePopper();
      this.picker.value = this.parsedValue;
      this.picker.resetView && this.picker.resetView();
      this.$nextTick(() => { 
        this.picker.adjustSpinners && this.picker.adjustSpinners(); 
      });
    },

    unmountPicker() {
      if (this.picker) {
        this.picker.$destroy(); 
        this.picker.$off();
        if (typeof this.unwatchPickerOptions === 'function') {
          this.unwatchPickerOptions();
        }
        this.picker.$el.parentNode.removeChild(this.picker.$el);
        this.picker = null;
      }
    },

    emitInput(val) { 
      const formatted = this.formatToValue(val); 
      if (!valueEquals(this.value, formatted)) {
        this.$emit('input', formatted); 
      }
    },
    emitChange(val) {
      const formatted = this.formatToValue(val);
      if (!valueEquals(formatted, this.valueOnOpen)) {
        this.$emit('change', formatted);
        this.dispatch('ElFormItem', 'el.form.change', formatted);
        this.valueOnOpen = formatted;
      }
    },

    mountPicker() {
      this.picker = new Vue(this.panel).$mount();
      this.picker.defaultValue = this.defaultValue;
      this.picker.defaultTime = this.defaultTime;
      this.picker.popperClass = this.popperClass;
      this.popperElm = this.picker.$el;
      this.picker.width = this.reference.getBoundingClientRect().width;
      this.picker.showTime = this.actualType === 'datetime' || this.actualType === 'datetimerange';
      this.picker.selectionMode = this.selectionMode;
      this.picker.unlinkPanels = this.unlinkPanels;
      this.picker.arrowControl = this.arrowControl || this.timeArrowControl || false;
      this.picker.format = this.format;
      this.$watch('format', format => { this.picker.format = format; });

      const updateOptions = () => {
        const options = this.pickerOptions;
        if (options && options.selectableRange) {
          let ranges = options.selectableRange;
          const parser = TYPE_VALUE_RESOLVER_MAP.datetimerange.parser;
          ranges = Array.isArray(ranges) ? ranges : [ranges];
          this.picker.selectableRange = ranges.map(range => 
            parser(range, DEFAULT_FORMATS.timerange, this.rangeSeparator)
          );
        }
        for (const option in options) {
          if (options.hasOwnProperty(option) && option !== 'selectableRange' && option !== 'format') {
            this.picker[option] = options[option];
          }
        }
        const shortcuts = (options.shortcuts || []).concat(options.sidebarShortcuts || []);
        this.picker.shortcuts = shortcuts.length > 0 ? shortcuts : undefined;
      };
      updateOptions();
      this.unwatchPickerOptions = this.$watch('pickerOptions', updateOptions, { deep: true });
      
      this.$el.appendChild(this.picker.$el);
      this.picker.resetView && this.picker.resetView();
      
      // 事件监听
      this.picker.$on('dodestroy', this.doDestroy);
      this.picker.$on('pick', (date = '', visible = false) => {
        if (this.onPick) {
          this.onPick(date, visible);
        } else { 
          this.userInput = null; 
          this.pickerVisible = this.picker.visible = visible; 
          this.emitInput(date); 
          this.picker.resetView && this.picker.resetView(); 
        }
      });
      this.picker.$on('update:date', date => { this.picker.date = date; });
      this.picker.$on('select-range', (start, end, pos) => {
        if (this.refInput.length === 0) return;
        const input = (!pos || pos === 'min') ? this.refInput[0] : this.refInput[1];
        input.setSelectionRange(start, end); 
        input.focus();
      });
      this.picker.$on('preview', val => { this.rangePreview = val; });
      this.picker.$on('pick-start-date', () => { 
        if (typeof this.handlePickStartDate === 'function') {
          this.handlePickStartDate(); 
        }
      });
      this.picker.$on('pick-end-date', () => { 
        if (typeof this.handlePickEndDate === 'function') {
          this.handlePickEndDate(); 
        }
      });
    }
  }
};
