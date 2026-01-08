/**
 * @fileoverview 日期选择器配置管理模块 
 * 
 * 提供集中配置管理：默认配置、配置合并、配置验证
 * 
 * @module core/config
 */

// 导入常量定义 
import { DEFAULT_FORMATS, HAVE_TRIGGER_TYPES, PLACEMENT_MAP, SELECTION_MODE_MAP } from './constants';

/**
 * 日期选择器配置管理类（单例模式）
 * @class DatePickerConfig
 */
class DatePickerConfig {
  /** 创建配置实例 */
  constructor() {
    this._config = this._getDefaultConfig();
  }

  /** 获取默认配置 */
  _getDefaultConfig() {
    return {
      // 格式配置 
      formats: { ...DEFAULT_FORMATS },
      
      // 行为配置 
      clearable: true,
      editable: true,
      align: 'left',
      rangeSeparator: '-',
      validateEvent: true,
      firstDayOfWeek: 7,
      
      // 弹出层配置 
      placementMap: { ...PLACEMENT_MAP },
      appendToBody: true,
      offset: 0,
      boundariesPadding: 5,
      arrowOffset: 35,
      
      // 图标配置 
      clearIcon: 'el-icon-circle-close',
      dateIcon: 'el-icon-date',
      timeIcon: 'el-icon-time',
      
      // 动画配置 
      transitionName: 'el-slide-up',
      
      // 国际化配置 
      locale: 'zh-CN',
      
      // 触发器和选择模式配置 
      haveTriggerTypes: [...HAVE_TRIGGER_TYPES],
      selectionModeMap: { ...SELECTION_MODE_MAP }
    };
  }
  
  /** 获取完整配置（副本） */
  getConfig() { return { ...this._config }; }

  /** 获取指定配置项 */
  get(key) { return this._config[key]; }

  /** 设置配置项（带验证） */
  set(key, value) {
    if (this._validateConfig(key, value)) this._config[key] = value;
    return this;
  }
  
  /** 批量设置配置 */
  setConfig(config) {
    Object.keys(config).forEach(key => this.set(key, config[key]));
    return this;
  }
  
  /** 重置为默认配置 */
  reset() {
    this._config = this._getDefaultConfig();
    return this;
  }

  /** 合并配置（深度合并） */
  merge(customConfig) { return this._deepMerge(this._config, customConfig); }

  /** 深度合并对象 */
  _deepMerge(target, source) {
    const result = { ...target };
    Object.keys(source).forEach(key => {
      const sv = source[key], tv = target[key];
      result[key] = (this._isObject(sv) && this._isObject(tv)) 
        ? this._deepMerge(tv, sv) 
        : sv;
    });
    return result;
  }

  /** 判断是否为普通对象 */
  _isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  /** 配置验证 */
  _validateConfig(key, value) {
    // 基础验证逻辑
    if (key === 'firstDayOfWeek') {
      return typeof value === 'number' && value >= 1 && value <= 7;
    }
    if (key === 'align') {
      return ['left', 'center', 'right'].includes(value);
    }
    return true;
  }
}

// 创建单例实例
const datePickerConfig = new DatePickerConfig();

export { DatePickerConfig, datePickerConfig };
export default datePickerConfig;
