/**
 * @fileoverview 日期选择器组件入口模块
 * 
 * 本模块是日期选择器组件库的主入口，负责：
 * - 导出 DatePicker 组件
 * - 提供 Vue 插件安装方法
 * - 导出核心工具模块供外部使用
 * 
 * 使用方式：
 * 1. 全局注册：Vue.use(DatePicker)
 * 2. 局部注册：components: { ElDatePicker: DatePicker }
 * 3. 使用核心模块：import { panelFactory } from 'rw-element/packages/date-picker'
 * 
 */

// 导入主组件
import DatePicker from './src/picker/date-picker.vue';

// 导入核心模块（可选导出）
import { panelFactory } from './src/core/panel-factory';
import { formatterFactory, parserFactory } from './src/core/value-resolver-factory';
import { DatePickerConfig } from './src/core/config';
import * as Constants from './src/core/constants';

/**
 * Vue 插件安装方法
 * 将 DatePicker 组件注册为全局组件
 * 
 * @param {Vue} Vue - Vue 构造函数 
 */
DatePicker.install = function install(Vue) {
  // 使用组件的 name 属性作为注册名称
  Vue.component(DatePicker.name, DatePicker);
};

// 导出核心工具模块
export { 
  // 面板工厂：用于创建不同类型的面板组件
  panelFactory,
  
  // 格式化器工厂：用于格式化日期值
  formatterFactory,
  
  // 解析器工厂：用于解析日期字符串
  parserFactory,
  
  // 配置管理类：管理日期选择器的全局配置
  DatePickerConfig,
  
  // 常量模块：包含所有常量定义
  Constants
};

// 默认导出 DatePicker 组件
export default DatePicker;
