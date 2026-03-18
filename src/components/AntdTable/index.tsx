
import React, { useEffect, useMemo, useState } from 'react';
import { Button, Table, Modal, Drawer, Form, Space, Popconfirm } from 'antd';
import { PlusOutlined, DeleteOutlined, DownloadOutlined, SyncOutlined } from '@ant-design/icons';
import type { AntdTableProps, ColumnType, OptionsType } from './types';
import DynamicForm from './DynamicForm';
import SearchForm from './SearchForm';

// 默认配置
const defaultOptions: Partial<OptionsType> = {
  pageListKey: 'list',
  pageTotalKey: 'total',
  pk: 'id',
  showSearch: true,
  needPagination: true,
  autoRequest: true,
  dialogWidth: 600,
  modelType: 'dialog',
  addText: '新增',
  editText: '编辑',
  deleteText: '批量删除',
  deleteSelectTip: '确定要删除选中的数据吗？',
  exportText: '导出',
  okText: '确定',
  cancelText: '取消',
};

function AntdTable<T extends Record<string, any>>(props: AntdTableProps<T>) {
  // 合并用户配置和默认配置
  const options = useMemo<OptionsType>(() => {
    return { ...defaultOptions, ...props.options } as OptionsType;
  }, [props.options]);

  const { columns } = props;

  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<T[]>([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [currentRow, setCurrentRow] = useState<T | undefined>(undefined);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchParams, setSearchParams] = useState<Record<string, any>>({});

  // 获取数据
  const getList = async (params: any = {}, customSearchParams?: any) => {
    if (!options.api) return;
    setLoading(true);
    try {
      // 优先使用传入的搜索参数，否则回退到 state
      const finalSearchParams = customSearchParams !== undefined ? customSearchParams : searchParams;
      
      const requestParams = {
        current: params.current || pagination.current,
        size: params.pageSize || pagination.pageSize,
        ...finalSearchParams,
        ...params,
      };

      // 钩子：beforeRequest
      options.beforeRequest && await options.beforeRequest(requestParams);

      const res = await options.api(requestParams);
      
      if (res) {
        const list = options.needPagination ? res[options.pageListKey!] || [] : res;
        const total = options.needPagination ? res[options.pageTotalKey!] || 0 : 0;
        setDataSource(list);
        setPagination(prev => ({ ...prev, total }));
        
        // 钩子：afterRequest
        options.afterRequest && await options.afterRequest(res);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  // 组件加载时自动请求
  useEffect(() => {
    if (options.autoRequest) {
      getList();
    }
  }, []);

  // 渲染表格列
  const tableColumns = useMemo(() => {
    const baseColumns = columns.filter(col => !col.hideInTable);
    const actionColumn: ColumnType<T> = {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space>
          {options.edit?.api && <a onClick={() => openModal('edit', record)}>编辑</a>}
          {options.delete?.show && (
            <Popconfirm
              title="确定要删除吗？"
              onConfirm={() => handleDelete(record)}
              okText="确定"
              cancelText="取消"
            >
              <a style={{ color: 'red' }}>删除</a>
            </Popconfirm>
          )}
        </Space>
      ),
    };

    if (options.edit?.api || options.delete?.show) {
      return [...baseColumns, actionColumn];
    }
    return baseColumns;
  }, [columns, options.edit, options.delete]);

  const openModal = async (mode: 'add' | 'edit', record?: T) => {
    // 钩子：openBefore
    options.openBefore && await options.openBefore(mode);
    
    setModalMode(mode);
    setCurrentRow(record);
    setIsModalOpen(true);

    // 钩子：openAfter
    options.openAfter && await options.openAfter(mode);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentRow(undefined); // 关闭时清空
  };

  const handleFormFinish = async (values: any) => {
    try {
      if (modalMode === 'add' && options.add?.api) {
        // 钩子：beforeAdd
        options.beforeAdd && await options.beforeAdd(values);
        await options.add.api(values);
      } else if (modalMode === 'edit' && options.edit?.api) {
        // 钩子：beforeEdit
        const editData = { ...values, [options.pk!]: currentRow![options.pk!] };
        options.beforeEdit && await options.beforeEdit(editData);
        await options.edit.api(editData);
      }
      closeModal();
      getList(); // 刷新列表
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const formColumns = useMemo(() => {
    return columns.filter(col => {
      if (modalMode === 'add') return col.addDisplay;
      if (modalMode === 'edit') return col.editDisplay;
      return false;
    });
  }, [columns, modalMode]);

  const handleDelete = async (record: T) => {
    if (!options.delete?.api) return;
    try {
      await options.delete.api([record[options.pk!]]);
      getList(); // 刷新列表
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const handleDeleteAll = async () => {
    if (!options.deleteAll?.api) return;
    try {
      await options.deleteAll.api(selectedRowKeys);
      setSelectedRowKeys([]); // 清空选项
      getList(); // 刷新列表
    } catch (error) {
      console.error('Delete all error:', error);
    }
  };

  const handleSearch = (values: any) => {
    setPagination(prev => ({ ...prev, current: 1 })); // 重置到第一页
    setSearchParams(values);
    getList({ current: 1 }, values);
  };

  const handleReset = () => {
    const emptyParams = {};
    setPagination(prev => ({ ...prev, current: 1 }));
    setSearchParams(emptyParams);
    getList({ current: 1 }, emptyParams);
  };

  const handleExport = async () => {
    if (!options.export?.api) return;
    try {
      await options.export.api(searchParams);
    } catch (error) {
      console.error('Export error:', error);
    }
  };

  const renderForm = () => (
    <DynamicForm
      columns={formColumns}
      initialValues={currentRow}
      onFinish={handleFormFinish}
      onCancel={closeModal}
    />
  );

  return (
    <div className="antd-table-component">
      {/* 插槽：tableBefore */}
      {props.tableBefore}

      {/* 搜索区域 */}
      {options.showSearch && (
        <div style={{ marginBottom: 16 }}>
          <SearchForm
            columns={columns}
            onSearch={handleSearch}
            onReset={handleReset}
          />
        </div>
      )}
      
      {/* 工具栏 */}
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <Space>
          {options.add?.show && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal('add')}>
              {options.addText}
            </Button>
          )}
          {options.deleteAll?.show && (
            <Popconfirm
              title={options.deleteSelectTip}
              onConfirm={handleDeleteAll}
              disabled={selectedRowKeys.length === 0}
              okText={options.okText}
              cancelText={options.cancelText}
            >
              <Button
                type="primary"
                danger
                icon={<DeleteOutlined />}
                disabled={selectedRowKeys.length === 0}
              >
                {options.deleteText}
              </Button>
            </Popconfirm>
          )}

          {options.export?.show && (
            <Button 
              icon={<DownloadOutlined />} 
              onClick={handleExport}
            >
              {options.exportText}
            </Button>
          )}

          {/* 插槽：tableToolLeft */}
          {props.tableToolLeft}
        </Space>
        <Space>
          {/* 插槽：tableToolRight */}
          {props.tableToolRight}
          <Button icon={<SyncOutlined />} onClick={() => getList()}>刷新</Button>
        </Space>
      </div>

      {/* 表格 */}
      <Table<T>
        rowKey={options.pk!}
        rowSelection={{
          type: 'checkbox',
          selectedRowKeys,
          onChange: (keys) => setSelectedRowKeys(keys),
        }}
        columns={tableColumns}
        dataSource={dataSource}
        loading={loading}
        pagination={options.needPagination && {
          ...pagination,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: total => `共 ${total} 条`,
        }}
        onChange={(pagination) => {
            setPagination({current: pagination.current!, pageSize: pagination.pageSize!, total: pagination.total!});
            getList({current: pagination.current, size: pagination.pageSize});
        }}
      />

      {/* 插槽：tableAfter */}
      {props.tableAfter}

      {/* 新增/编辑弹窗 */}
      {options.modelType === 'drawer' ? (
        <Drawer
          title={modalMode === 'add' ? options.addText : options.editText}
          open={isModalOpen}
          onClose={closeModal}
          width={options.dialogWidth}
          destroyOnClose
        >
          {isModalOpen && renderForm()}
        </Drawer>
      ) : (
        <Modal
          destroyOnClose
          title={modalMode === 'add' ? options.addText : options.editText}
          open={isModalOpen}
          onCancel={closeModal}
          width={options.dialogWidth}
          footer={null}
        >
          {isModalOpen && renderForm()}
        </Modal>
      )}
    </div>
  );
  
}

export default AntdTable;
