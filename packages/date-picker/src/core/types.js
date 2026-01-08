/**
 * @fileoverview 日期选择器类型定义模块
 * 
 * 本模块使用 JSDoc 定义了日期选择器组件中使用的所有类型，包括：
 * - 面板组件接口
 * - 格式化器接口
 * - 解析器接口
 * - 配置对象类型
 * - 事件对象类型
 * - 单元格对象类型
 * 
 * 虽然 Vue 2.x 不支持 TypeScript 类型系统，
 * 但使用 JSDoc 可以提供类型提示和文档支持。
 * 
 */

/**
 * @typedef {Object} PanelComponent
 * @description 面板组件接口定义
 * @property {string} name - 组件名称
 * @property {Object} props - 组件属性定义
 * @property {Object} data - 组件数据定义
 * @property {Object} computed - 计算属性定义
 * @property {Object} methods - 方法定义
 */

/**
 * @typedef {Object} FormatterStrategy
 * @description 格式化策略接口定义
 * @property {Function} format - 格式化函数 (value: any, format: string) => string
 */

/**
 * @typedef {Object} ParserStrategy
 * @description 解析策略接口定义
 * @property {Function} parse - 解析函数 (text: string, format: string, separator?: string) => any
 */

/**
 * @typedef {Object} ValueResolver
 * @description 值解析器接口定义，包含格式化和解析能力
 * @property {Function} formatter - 格式化函数
 * @property {Function} parser - 解析函数
 */

/**
 * @typedef {Object} DatePickerOptions
 * @description 日期选择器选项配置
 * @property {Array<ShortcutOption>} [shortcuts] - 快捷选项列表
 * @property {Function} [disabledDate] - 禁用日期判断函数
 * @property {Function} [cellClassName] - 单元格类名函数
 * @property {number} [firstDayOfWeek=7] - 一周的第一天（1-7，1为周一，7为周日）
 * @property {Function} [onPick] - 选择回调函数
 */

/**
 * @typedef {Object} ShortcutOption
 * @description 快捷选项定义
 * @property {string} text - 显示文本
 * @property {Function} onClick - 点击回调函数，接收 picker 实例作为参数
 * @property {Date|Array<Date>} [value] - 快捷选项的值
 */

/**
 * @typedef {Object} RangeState
 * @description 范围选择状态定义
 * @property {Date|null} endDate - 结束日期
 * @property {boolean} selecting - 是否正在选择中
 */

/**
 * @typedef {Object} CellData
 * @description 单元格数据定义
 * @property {number} row - 行索引
 * @property {number} column - 列索引
 * @property {string} type - 单元格类型 ('normal'|'today'|'week'|'prev-month'|'next-month')
 * @property {boolean} inRange - 是否在选中范围内
 * @property {boolean} start - 是否为范围起始
 * @property {boolean} end - 是否为范围结束
 * @property {string|number} text - 显示文本
 * @property {boolean} selected - 是否被选中
 * @property {boolean} disabled - 是否禁用
 */

/**
 * @typedef {Object} PickEvent
 * @description 选择事件对象定义
 * @property {Date|Array<Date>} value - 选中的值
 * @property {boolean} visible - 是否保持面板可见
 */

/**
 * @typedef {Object} RangePickEvent
 * @description 范围选择事件对象定义
 * @property {Date|null} minDate - 起始日期
 * @property {Date|null} maxDate - 结束日期
 * @property {boolean} [close=true] - 是否关闭面板
 */

/**
 * @typedef {Object} TimePickerOptions
 * @description 时间选择器选项定义
 * @property {string} [selectableRange] - 可选时间范围
 * @property {string} [format] - 时间格式
 */

/**
 * @typedef {Object} DatePickerConfig
 * @description 日期选择器全局配置
 * @property {Object} formats - 格式配置
 * @property {boolean} clearable - 是否可清空
 * @property {boolean} editable - 是否可编辑
 * @property {string} align - 对齐方式
 * @property {string} rangeSeparator - 范围分隔符
 * @property {boolean} validateEvent - 是否触发表单验证
 * @property {number} firstDayOfWeek - 一周第一天
 */

/**
 * @typedef {'date'|'datetime'|'week'|'month'|'year'|'quarter'|'time'|'daterange'|'monthrange'|'yearrange'|'quarterrange'|'datetimerange'|'timerange'|'weekrange'|'dates'|'months'|'years'} PickerType
 * @description 选择器类型
 */

/**
 * @typedef {'day'|'week'|'month'|'year'|'quarter'|'dates'|'months'|'years'} SelectionMode
 * @description 选择模式
 */
