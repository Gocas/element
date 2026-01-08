/**
 * @fileoverview 日期选择器常量定义模块
 * 
 * 集中定义所有常量：格式、类型、位置映射、键盘码等
 * 
 * @module core/constants
 */

/** 默认日期格式映射 */
export const DEFAULT_FORMATS = {
  date: 'yyyy-MM-dd',             // 日期 / Date
  month: 'yyyy-MM',               // 月份 / Month
  months: 'yyyy-MM',              // 多月份 / Multiple months
  datetime: 'yyyy-MM-dd HH:mm:ss', // 日期时间 / DateTime
  time: 'HH:mm:ss',               // 时间 / Time
  week: 'yyyyWW',                 // 周 / Week
  timerange: 'HH:mm:ss',          // 时间范围 / Time range
  daterange: 'yyyy-MM-dd',        // 日期范围 / Date range
  monthrange: 'yyyy-MM',          // 月份范围 / Month range
  datetimerange: 'yyyy-MM-dd HH:mm:ss', // 日期时间范围 / DateTime range
  year: 'yyyy',                   // 年份 / Year
  years: 'yyyy',                  // 多年份 / Multiple years
  quarter: "yyyy-'Q'q",           // 季度 / Quarter
  weekrange: 'yyyyWW',            // 周范围 / Week range
  yearrange: 'yyyy',              // 年份范围 / Year range
  quarterrange: "yyyy-'Q'q",      // 季度范围 / Quarter range
  dates: 'yyyy-MM-dd'             // 多日期 / Multiple dates
};

/** 支持触发器的类型列表  */
export const HAVE_TRIGGER_TYPES = [
  'date', 'datetime', 'time', 'time-select', 'week', 'month', 'year', 'quarter',
  'daterange', 'monthrange', 'timerange', 'datetimerange', 'dates', 'months',
  'years', 'weekrange', 'yearrange', 'quarterrange'
];

/** 弹出层位置映射  */
export const PLACEMENT_MAP = {
  left: 'bottom-start',   // 左对齐 / Left align
  center: 'bottom',       // 居中 / Center
  right: 'bottom-end'     // 右对齐 / Right align
};

/** 选择模式映射  */
export const SELECTION_MODE_MAP = {
  week: 'week', month: 'month', year: 'year', quarter: 'quarter',
  dates: 'dates', months: 'months', years: 'years', default: 'day'
};

/** 面板类型枚举  */
export const PANEL_TYPES = {
  DATE: 'date', DATE_RANGE: 'daterange', DATETIME: 'datetime', DATETIME_RANGE: 'datetimerange',
  MONTH: 'month', MONTH_RANGE: 'monthrange', YEAR: 'year', YEAR_RANGE: 'yearrange',
  QUARTER: 'quarter', QUARTER_RANGE: 'quarterrange', TIME: 'time', TIME_RANGE: 'timerange',
  TIME_SELECT: 'time-select', WEEK: 'week', WEEK_RANGE: 'weekrange'
};

/** 键盘按键码  */
export const KEY_CODES = {
  ENTER: 13, TAB: 9, ESC: 27, SPACE: 32, LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40,
  PAGE_UP: 33, PAGE_DOWN: 34, HOME: 36, END: 35
};

/** 范围选择状态  */
export const RANGE_STATE = { NONE: 'none', SELECTING: 'selecting', SELECTED: 'selected' };

/** 视图类型  */
export const VIEW_TYPES = { DATE: 'date', MONTH: 'month', YEAR: 'year', QUARTER: 'quarter', TIME: 'time' };

/** 单元格类型  */
export const CELL_TYPES = {
  NORMAL: 'normal', TODAY: 'today', WEEK: 'week', PREV_MONTH: 'prev-month', NEXT_MONTH: 'next-month'
};

/** 一周的天数  */
export const WEEKS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

/** 月份名称  */
export const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** 季度名称  */
export const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];
