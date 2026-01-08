/**
 * @fileoverview 面板工厂模块 
 * 
 * 实现工厂模式、单例模式、注册表模式，用于动态创建/获取面板组件
 * 
 * @module core/panel-factory
 */

// 导入面板组件 
import DatePanel from '../panel/date/date';
import DateRangePanel from '../panel/date/date-range';
import MonthPanel from '../panel/month/month';
import MonthRangePanel from '../panel/month/month-range';
import YearPanel from '../panel/year/year';
import YearRangePanel from '../panel/year/year-range';
import QuarterPanel from '../panel/quarter/quarter';
import QuarterRangePanel from '../panel/quarter/quarter-range';
import TimePanel from '../panel/time/time';
import TimeRangePanel from '../panel/time/time-range';
import TimeSelectPanel from '../panel/time/time-select';
import WeekRangePanel from '../panel/week/week-range';
import DateTimePanel from '../panel/date/date-time';
import DateTimeRangePanel from '../panel/date/date-time-range';
import { PANEL_TYPES } from './constants';

/**
 * 面板工厂类 
 * 负责管理和创建各种类型的面板组件
 * @class PanelFactory
 */
class PanelFactory {
  constructor() {
    this._registry = new Map();   // 面板注册表 
    this._cache = new Map();      // 面板实例缓存 
    this._aliases = new Map();    // 类型别名映射 
    this._initDefaultPanels();
    this._initAliases();
  }

  /** 初始化默认面板注册  */
  _initDefaultPanels() {
    const { DATE, DATE_RANGE, DATETIME, DATETIME_RANGE, MONTH, MONTH_RANGE,
            YEAR, YEAR_RANGE, QUARTER, QUARTER_RANGE, TIME, TIME_RANGE,
            TIME_SELECT, WEEK, WEEK_RANGE } = PANEL_TYPES;
    
    this._registry.set(DATE, DatePanel);
    this._registry.set(DATE_RANGE, DateRangePanel);
    this._registry.set(DATETIME, DateTimePanel);
    this._registry.set(DATETIME_RANGE, DateTimeRangePanel);
    this._registry.set(MONTH, MonthPanel);
    this._registry.set(MONTH_RANGE, MonthRangePanel);
    this._registry.set(YEAR, YearPanel);
    this._registry.set(YEAR_RANGE, YearRangePanel);
    this._registry.set(QUARTER, QuarterPanel);
    this._registry.set(QUARTER_RANGE, QuarterRangePanel);
    this._registry.set(TIME, TimePanel);
    this._registry.set(TIME_RANGE, TimeRangePanel);
    this._registry.set(TIME_SELECT, TimeSelectPanel);
    this._registry.set(WEEK, DatePanel);  // 周选择使用日期面板
    this._registry.set(WEEK_RANGE, WeekRangePanel);
  }

  /** 初始化类型别名  */
  _initAliases() {
    this._aliases.set('dates', PANEL_TYPES.DATE);
    this._aliases.set('months', PANEL_TYPES.MONTH);
    this._aliases.set('years', PANEL_TYPES.YEAR);
    this._aliases.set('week', PANEL_TYPES.DATE);
  }

  /** 解析类型名称（处理别名）*/
  _resolveType(type) {
    return this._aliases.has(type) ? this._aliases.get(type) : type;
  }

  /** 根据类型获取面板组件  */
  getPanel (type) {
    const resolvedType = this._resolveType(type);
    const panel = this._registry.get(resolvedType);
    if (panel) return panel;
    console.warn(`[PanelFactory] Unknown type: "${type}", using DatePanel`);
    return this._registry.get(PANEL_TYPES.DATE);
  }

  /** 注册新的面板类型  */
  register(type, panelComponent) {
    if (!type || typeof type !== 'string') {
      console.error('[PanelFactory] Invalid type');
      return this;
    }
    if (!panelComponent || typeof panelComponent !== 'object') {
      console.error('[PanelFactory] Invalid panel component');
      return this;
    }
    this._registry.set(type, panelComponent);
    this._cache.delete(type);
    return this;
  }

  /** 注销面板类型  */
  unregister(type) {
    this._cache.delete(type);
    return this._registry.delete(type);
  }

  /** 添加类型别名  */
  addAlias(alias, type) {
    this._aliases.set(alias, type);
    return this;
  }

  /** 检查是否存在指定类型  */
  has(type) { return this._registry.has(this._resolveType(type)); }

  /** 获取所有已注册类型  */
  getRegisteredTypes() { return Array.from(this._registry.keys()); }

  /** 获取所有别名  */
  getAliases() {
    const aliases = {};
    this._aliases.forEach((v, k) => { aliases[k] = v; });
    return aliases;
  }

  /** 判断是否为范围类型  */
  isRangeType(type) { return type && type.indexOf('range') > -1; }

  /** 判断是否为多选类型  */
  isMultipleType(type) { return ['dates', 'months', 'years'].includes(type); }

  /** 获取基础类型  */
  getBaseType(type) {
    const rangeToBase = {
      daterange: 'date', datetimerange: 'datetime', monthrange: 'month',
      yearrange: 'year', quarterrange: 'quarter', timerange: 'time', weekrange: 'week'
    };
    return rangeToBase[type] || type;
  }

  /** 清除缓存  */
  clearCache() { this._cache.clear(); }
}

// 创建单例并导出  
const panelFactory = new PanelFactory();
export { PanelFactory, panelFactory };
export default panelFactory;
