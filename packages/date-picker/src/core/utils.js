/**
 * @fileoverview 日期选择器工具函数模块 
 * 
 * 提供日期验证、比较、范围处理等纯函数
 * 
 * @module core/utils
 */

// 导入日期工具函数 
import { isDate, clearTime } from 'rowinself-ui/src/utils/date-util';

/**
 * 判断两个值是否相等（支持 Date 和数组深度比较）
 * 
 * @param {any} a - 值 A 
 * @param {any} b - 值 B 
 * @returns {boolean} 是否相等 
 */
export const valueEquals = function(a, b) {
  // 日期比较函数 
  const dateEquals = (a, b) => {
    const aIsDate = a instanceof Date;
    const bIsDate = b instanceof Date;
    if (aIsDate && bIsDate) return a.getTime() === b.getTime();
    if (!aIsDate && !bIsDate) return a === b;
    return false;
  };

  const aIsArray = a instanceof Array;
  const bIsArray = b instanceof Array;
  
  // 数组比较 
  if (aIsArray && bIsArray) {
    if (a.length !== b.length) return false;
    return a.every((item, index) => dateEquals(item, b[index]));
  }
  
  // 非数组比较 
  if (!aIsArray && !bIsArray) return dateEquals(a, b);
  return false;
};

/**
 * 判断是否为有效的日期值 
 * @param {any} value - 待检查的值 
 * @returns {boolean} 是否为有效日期 
 */
export const isValidDate = function(value) {
  if (value instanceof Date) return !isNaN(value.getTime());
  if (Array.isArray(value)) {
    return value.every(item => item instanceof Date && !isNaN(item.getTime()));
  }
  return false;
};

/**
 * 获取日期时间戳（清除时分秒） 
 * @param {Date|string|number} time - 日期值 
 * @returns {number} 时间戳 
 */
export const getDateTimestamp = function(time) {
  if (typeof time === 'number' || typeof time === 'string') {
    return clearTime(new Date(time)).getTime();
  }
  if (time instanceof Date) return clearTime(time).getTime();
  return NaN;
};

/**
 * 判断日期是否在范围内 
 * @param {Date} date - 待检查的日期 
 * @param {Date} minDate - 最小日期 
 * @param {Date} maxDate - 最大日期 
 * @returns {boolean} 是否在范围内 
 */
export const isDateInRange = function(date, minDate, maxDate) {
  if (!date) return false;
  const timestamp = getDateTimestamp(date);
  const minTimestamp = minDate ? getDateTimestamp(minDate) : -Infinity;
  const maxTimestamp = maxDate ? getDateTimestamp(maxDate) : Infinity;
  return timestamp >= minTimestamp && timestamp <= maxTimestamp;
};

/**
 * 确保日期在范围内 
 * @param {Date} date - 日期 
 * @param {Date} minDate - 最小日期 
 * @param {Date} maxDate - 最大日期 
 * @returns {Date} 范围内的日期 
 */
export const clampDate = function(date, minDate, maxDate) {
  if (!date) return date;
  let result = new Date(date);
  if (minDate && date < minDate) result = new Date(minDate);
  if (maxDate && date > maxDate) result = new Date(maxDate);
  return result;
};

/**
 * 判断是否为字符串 
 * @param {any} val - 待检查的值 
 * @returns {boolean} 是否为字符串 
 */
export const isString = (val) => typeof val === 'string' || val instanceof String;

/**
 * 判断是否为空值 
 * @param {any} val - 待检查的值 
 * @returns {boolean} 是否为空 
 */
export const isEmpty = function(val) {
  if (val === null || val === undefined) return true;
  if (typeof val === 'string' && val.trim() === '') return true;
  if (Array.isArray(val)) {
    return val.length === 0 || val.every(item => isEmpty(item));
  }
  return false;
};

/**
 * 安全获取数组元素 
 * @param {Array} arr - 数组 
 * @param {number} index - 索引 
 * @param {any} defaultValue - 默认值 
 * @returns {any} 元素值或默认值 
 */
export const safeGet = (arr, index, defaultValue = null) => {
  if (!Array.isArray(arr)) return defaultValue;
  return arr[index] !== undefined ? arr[index] : defaultValue;
};

/**
 * 创建日期范围数组（确保顺序正确） 
 * @param {Date} startDate - 起始日期 
 * @param {Date} endDate - 结束日期 
 * @returns {Array<Date>} 排序后的日期数组 
 */
export const createDateRange = function(startDate, endDate) {
  if (!startDate || !endDate) return [startDate, endDate];
  return startDate > endDate ? [endDate, startDate] : [startDate, endDate];
};

/**
 * 深度克隆日期或日期数组 
 * @param {Date|Array<Date>} value - 日期值 
 * @returns {Date|Array<Date>} 克隆后的值 
 */
export const cloneDate = function(value) {
  if (value instanceof Date) return new Date(value);
  if (Array.isArray(value)) {
    return value.map(item => item instanceof Date ? new Date(item) : item);
  }
  return value;
};
