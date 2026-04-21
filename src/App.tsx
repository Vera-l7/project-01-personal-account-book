import { useState, useEffect } from 'react';
import AddRecord from './components/AddRecord';
import RecordList from './components/RecordList';
import StatisticsPanel from './components/StatisticsPanel';
import { getAllRecords, initDefaultCategories, getAllCategories, exportToCSV } from './db/accountBookDB';
import type { AccountRecord, Category } from './types';
import './App.css';

type TabType = 'records' | 'statistics';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('records');
  const [records, setRecords] = useState<AccountRecord[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    initialize();
  }, []);

  const initialize = async () => {
    await initDefaultCategories();
    await loadData();
  };

  const loadData = async () => {
    const allRecords = await getAllRecords();
    const allCategories = await getAllCategories();
    setRecords(allRecords);
    setCategories(allCategories);
  };

  const handleRefresh = () => {
    loadData();
    setRefreshTrigger(prev => prev + 1);
  };

  const handleExport = async () => {
    const csv = await exportToCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `account-book-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  // 计算本月统计
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();
  const monthlyRecords = records.filter(r => {
    const date = new Date(r.date);
    return date.getFullYear() === currentYear && date.getMonth() + 1 === currentMonth;
  });

  const totalIncome = monthlyRecords
    .filter(r => r.type === 'income')
    .reduce((sum, r) => sum + r.amount, 0);

  const totalExpense = monthlyRecords
    .filter(r => r.type === 'expense')
    .reduce((sum, r) => sum + r.amount, 0);

  const balance = totalIncome - totalExpense;

  return (
    <div className="app">
      <header className="app-header">
        <h1>我的记账本</h1>
        <button className="export-btn" onClick={handleExport} title="导出CSV">
          导出
        </button>
      </header>

      {/* 本月概览 */}
      <section className="monthly-overview">
        <div className="overview-card income">
          <span className="icon">📈</span>
          <div className="info">
            <span className="label">本月收入</span>
            <span className="amount">+¥{totalIncome.toFixed(2)}</span>
          </div>
        </div>
        <div className="overview-card expense">
          <span className="icon">📉</span>
          <div className="info">
            <span className="label">本月支出</span>
            <span className="amount">-¥{totalExpense.toFixed(2)}</span>
          </div>
        </div>
        <div className="overview-card balance">
          <span className="icon">💰</span>
          <div className="info">
            <span className="label">本月余额</span>
            <span className="amount">¥{balance.toFixed(2)}</span>
          </div>
        </div>
      </section>

      {/* 标签页切换 */}
      <nav className="tab-nav">
        <button
          className={`tab-btn ${activeTab === 'records' ? 'active' : ''}`}
          onClick={() => setActiveTab('records')}
        >
          记账记录
        </button>
        <button
          className={`tab-btn ${activeTab === 'statistics' ? 'active' : ''}`}
          onClick={() => setActiveTab('statistics')}
        >
          统计分析
        </button>
      </nav>

      {/* 内容区域 */}
      <main className="app-content">
        {activeTab === 'records' && (
          <>
            <AddRecord onSuccess={handleRefresh} />
            <RecordList
              records={records}
              categories={categories}
              onDelete={handleRefresh}
            />
          </>
        )}
        {activeTab === 'statistics' && (
          <StatisticsPanel refreshTrigger={refreshTrigger} />
        )}
      </main>

      {/* 底部信息 */}
      <footer className="app-footer">
        <p>个人记账本 v1.0 - 数据存储于本地浏览器</p>
      </footer>
    </div>
  );
}

export default App;