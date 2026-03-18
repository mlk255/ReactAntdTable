
import type { FormItemProps } from 'antd';

// 定义API函数的通用类型
export type ApiFun<T = any, R = any> = (params: T) => Promise<R>;

// 表格列的定义
export interface ColumnType<T = any> {
  // antd Table.Column所需的核心字段
  title: string;
  dataIndex: string;
  key?: string;
  width?: number | string;

  // 控制在表单中的行为
  formItemProps?: FormItemProps & {
    // antd的Form.Item的props
    type?: 'input' | 'select' | 'datepicker' | 'treeselect' | 'radio' | 'custom'; // 输入框类型
    options?: { label: string; value: any }[]; // 针对select/radio等
    component?: React.ReactNode; // 针对自定义组件
  };
  
  // 控制在不同表单中的显示/隐藏/禁用状态
  addDisplay?: boolean;
  editDisplay?: boolean;
  addDisabled?: boolean;
  editDisabled?: boolean;

  // 控制在搜索区域的行为
  search?: boolean;
  
  // 自定义渲染函数
  render?: (text: any, record: T, index: number) => React.ReactNode;
  
  // 控制在表格中隐藏
  hideInTable?: boolean;

  // 表单联动控制
  controlShowFn?: (formData: any) => boolean;
}

// 组件的核心配置项
export interface OptionsType<T = any> {
  // --- 数据请求 ---
  api: ApiFun; // 获取表格数据的API
  pageListKey?: string; // 从API返回结果中获取列表数据的key，默认为'list'
  pageTotalKey?: string; // 从API返回结果中获取总数的key，默认为'total'

  // --- 钩子函数 ---
  beforeRequest?: (params: any) => void | Promise<void>;
  afterRequest?: (res: any) => void | Promise<void>;
  beforeAdd?: (formData: any) => void | Promise<void>;
  beforeEdit?: (formData: any) => void | Promise<void>;
  openBefore?: (mode: 'add' | 'edit') => void | Promise<void>;
  openAfter?: (mode: 'add' | 'edit') => void | Promise<void>;

  // --- CRUD API ---
  add?: {
    show?: boolean;
    api: ApiFun;
  };
  edit?: {
    api: ApiFun;
  };
  delete?: {
    show?: boolean;
    api: ApiFun;
  };
  deleteAll?: {
    show?: boolean;
    api: ApiFun;
    auth?: string[]; // 权限控制
  };
  export?: {
    show?: boolean;
    api: ApiFun;
    auth?: string[]; // 权限控制
  };

  // --- UI和行为控制 ---
  pk?: string; // 主键字段名，默认为'id'
  showSearch?: boolean; // 是否显示搜索区域
  needPagination?: boolean; // 是否需要分页
  autoRequest?: boolean; // 是否在组件挂载后自动请求数据
  dialogWidth?: number | string; // 增改弹窗的宽度
  modelType?: 'dialog' | 'drawer'; // 弹窗类型
  showTableTool?: boolean; // 是否显示表格工具栏右侧刷新按钮

  // --- 自定义文本 ---
  addText?: string;
  editText?: string;
  deleteText?: string;
  deleteSelectTip?: string;
  exportText?: string;
  okText?: string;
  cancelText?: string;
}

// AntdTable组件的Props
export interface AntdTableProps<T = any> {
  columns: ColumnType<T>[];
  options: Partial<OptionsType<T>>;
  
  // 插槽支持 (React Render Props)
  tableBefore?: React.ReactNode;
  tableAfter?: React.ReactNode;
  tableToolLeft?: React.ReactNode;
  tableToolRight?: React.ReactNode;
}

