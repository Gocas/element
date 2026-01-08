/**
 * @fileoverview 混入模块入口 / Mixins Module Entry
 * 
 * 导出所有混入模块，提供统一的导入入口
 * Exports all mixin modules, providing unified import entry
 * 
 * @module mixins
 */

// 选择器混入 / Picker Mixin
import PickerMixin, { 
  TYPE_VALUE_RESOLVER_MAP, 
  parseAsFormatAndType, 
  formatAsFormatAndType,
  DATE_FORMATTER,
  DATE_PARSER,
  WEEK_FORMATTER,
  RANGE_FORMATTER,
  RANGE_PARSER
} from './picker-mixin';

// 面板混入 / Panel Mixin
import PanelMixin from './panel-mixin';

// 范围面板混入 / Range Panel Mixin
import RangePanelMixin, { calcDefaultValue } from './range-panel-mixin';

// 表格混入 / Table Mixin
import TableMixin, { getDateTimestamp, removeFromArray } from './table-mixin';

// 导出混入模块
// Export mixin modules
export { PickerMixin, PanelMixin, RangePanelMixin, TableMixin };

// 导出辅助函数
// Export helper functions
export { 
  // 从 picker-mixin 导出
  TYPE_VALUE_RESOLVER_MAP, 
  parseAsFormatAndType, 
  formatAsFormatAndType,
  DATE_FORMATTER,
  DATE_PARSER,
  WEEK_FORMATTER,
  RANGE_FORMATTER,
  RANGE_PARSER,
  
  // 从 range-panel-mixin 导出
  calcDefaultValue,
  
  // 从 table-mixin 导出
  getDateTimestamp,
  removeFromArray
};

// 默认导出
// Default export
export default {
  PickerMixin,
  PanelMixin,
  RangePanelMixin,
  TableMixin
};
