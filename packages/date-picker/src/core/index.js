/**
 * @fileoverview 日期选择器核心模块入口 
 * 
 * 导出核心架构组件：PanelFactory, FormatterFactory, ParserFactory, DatePickerConfig, Constants
 * Core module exports: PanelFactory, FormatterFactory, ParserFactory, DatePickerConfig, Constants
 * 
 * @module core
 */

// 面板工厂模块 / Panel factory module
import { PanelFactory, panelFactory } from './panel-factory';

// 格式化/解析策略工厂模块 / Formatter/parser strategy factory module
import { FormatterFactory, ParserFactory, formatterFactory, parserFactory } from './value-resolver-factory';

// 配置管理模块 / Config management module
import { DatePickerConfig } from './config';

// 常量定义模块 / Constants definition module
import * as Constants from './constants';

// 类型定义模块 / Types definition module
import * as Types from './types';

// 工具函数模块 / Utils module
import * as Utils from './utils';

// 混入模块 / Mixins module
import * as Mixins from '../mixins';

// 导出所有模块 / Export all modules
export { PanelFactory, panelFactory };
export { FormatterFactory, ParserFactory, formatterFactory, parserFactory };
export { DatePickerConfig };
export { Constants };
export { Types };
export { Utils };
export { Mixins };

// 默认导出 / Default export
export default {
  panelFactory,
  formatterFactory,
  parserFactory,
  DatePickerConfig,
  Constants,
  Types,
  Utils,
  Mixins
};
