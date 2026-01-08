/**
 * @fileoverview 值解析器工厂模块 
 * 
 * 实现策略模式和工厂模式，提供日期格式化/解析策略
 * 
 * @module core/value-resolver-factory
 */

import { formatDate, parseDate, getWeekNumber } from 'rowinself-ui/src/utils/date-util';
import { DEFAULT_FORMATS } from './constants';

/** 基础日期格式化  */
const DATE_FORMATTER = (value, format) => 
  format === 'timestamp' ? value.getTime() : formatDate(value, format);

/** 基础日期解析  */
const DATE_PARSER = (text, format) => 
  format === 'timestamp' ? new Date(Number(text)) : parseDate(text, format);

/** 周格式化  */
const WEEK_FORMATTER = (value, format) => {
  let week = getWeekNumber(value);
  const trueDate = new Date(value);
  // 处理跨年周 
  if (week === 1 && value.getMonth() === 11) {
    trueDate.setHours(0, 0, 0, 0);
    trueDate.setDate(trueDate.getDate() + 3 - (trueDate.getDay() + 6) % 7);
  }
  let date = formatDate(trueDate, format);
  return /WW/.test(date) 
    ? date.replace(/WW/, week < 10 ? '0' + week : week) 
    : date.replace(/W/, week);
};

/** 范围格式化  */
const RANGE_FORMATTER = (value, format) => {
  if (Array.isArray(value) && value.length === 2 && value[0] && value[1]) {
    return [DATE_FORMATTER(value[0], format), DATE_FORMATTER(value[1], format)];
  }
  return '';
};

/** 周范围格式化  */
const RANGE_WEEK_FORMATTER = (value, format) => {
  if (Array.isArray(value) && value.length === 2 && value[0] && value[1]) {
    return [WEEK_FORMATTER(value[0], format), WEEK_FORMATTER(value[1], format)];
  }
  return '';
};

/** 范围解析  */
const RANGE_PARSER = (array, format, separator) => {
  if (!Array.isArray(array)) array = array.split(separator);
  if (array.length === 2) {
    return [DATE_PARSER(array[0], format), DATE_PARSER(array[1], format)];
  }
  return [];
};

/** 多日期格式化  */
const MULTIPLE_FORMATTER = (value, format) => value.map(d => DATE_FORMATTER(d, format));

/** 多日期解析  */
const MULTIPLE_PARSER = (value, format) => 
  (typeof value === 'string' ? value.split(', ') : value)
    .map(d => d instanceof Date ? d : DATE_PARSER(d, format));

/** 格式化策略映射  */
const FORMATTER_STRATEGIES = {
  default: { format: v => v ? '' + v : '' },
  date: { format: DATE_FORMATTER },
  datetime: { format: DATE_FORMATTER },
  week: { format: WEEK_FORMATTER },
  month: { format: DATE_FORMATTER },
  year: { format: DATE_FORMATTER },
  quarter: { format: DATE_FORMATTER },
  time: { format: DATE_FORMATTER },
  daterange: { format: RANGE_FORMATTER },
  datetimerange: { format: RANGE_FORMATTER },
  monthrange: { format: RANGE_FORMATTER },
  yearrange: { format: RANGE_FORMATTER },
  quarterrange: { format: RANGE_FORMATTER },
  timerange: { format: RANGE_FORMATTER },
  weekrange: { format: RANGE_WEEK_FORMATTER },
  dates: { format: MULTIPLE_FORMATTER },
  months: { format: MULTIPLE_FORMATTER },
  years: { format: MULTIPLE_FORMATTER },
  number: { format: v => v ? '' + v : '' }
};

/** 解析策略映射  */
const PARSER_STRATEGIES = {
  default: { parse: t => (t === undefined || t === '') ? null : t },
  date: { parse: DATE_PARSER },
  datetime: { parse: DATE_PARSER },
  week: { parse: DATE_PARSER },
  month: { parse: DATE_PARSER },
  year: { parse: DATE_PARSER },
  quarter: { parse: DATE_PARSER },
  time: { parse: DATE_PARSER },
  daterange: { parse: RANGE_PARSER },
  datetimerange: { parse: RANGE_PARSER },
  monthrange: { parse: RANGE_PARSER },
  yearrange: { parse: RANGE_PARSER },
  quarterrange: { parse: RANGE_PARSER },
  timerange: { parse: RANGE_PARSER },
  weekrange: { parse: RANGE_PARSER },
  dates: { parse: MULTIPLE_PARSER },
  months: { parse: MULTIPLE_PARSER },
  years: { parse: MULTIPLE_PARSER },
  number: { parse: t => { const r = Number(t); return isNaN(t) ? null : r; } }
};

/** 格式化器工厂类  */
class FormatterFactory {
  constructor() { this._strategies = { ...FORMATTER_STRATEGIES }; }
  
  getStrategy(type) { return this._strategies[type] || this._strategies.default; }
  
  register(type, strategy) {
    if (!strategy || typeof strategy.format !== 'function') {
      console.error('[FormatterFactory] Invalid strategy');
      return this;
    }
    this._strategies[type] = strategy;
    return this;
  }
  
  format(value, customFormat, type) {
    if (!value) return null;
    const strategy = this.getStrategy(type);
    const format = customFormat || DEFAULT_FORMATS[type] || DEFAULT_FORMATS.date;
    return strategy.format(value, format);
  }
}

/** 解析器工厂类  */
class ParserFactory {
  constructor() { this._strategies = { ...PARSER_STRATEGIES }; }
  
  getStrategy(type) { return this._strategies[type] || this._strategies.default; }
  
  register(type, strategy) {
    if (!strategy || typeof strategy.parse !== 'function') {
      console.error('[ParserFactory] Invalid strategy');
      return this;
    }
    this._strategies[type] = strategy;
    return this;
  }
  
  parse(value, customFormat, type, rangeSeparator = '-') {
    if (!value) return null;
    const strategy = this.getStrategy(type);
    const format = customFormat || DEFAULT_FORMATS[type] || DEFAULT_FORMATS.date;
    return strategy.parse(value, format, rangeSeparator);
  }
}

// 创建单例并导出 
const formatterFactory = new FormatterFactory();
const parserFactory = new ParserFactory();

export { FormatterFactory, ParserFactory, formatterFactory, parserFactory };
export default { formatterFactory, parserFactory };
