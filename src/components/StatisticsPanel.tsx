import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { getMonthlyStatistics, getAllCategories } from '../db/accountBookDB';
import type { Category } from '../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface StatisticsPanelProps {
  refreshTrigger: number;
}

const StatisticsPanel: React.FC<StatisticsPanelProps> = ({ refreshTrigger }) => {
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [stats, setStats] = useState<{
    totalIncome: number;
    totalExpense: number;
    balance: number;
    categoryBreakdown: Record<string, number>;
  } | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    loadData();
  }, [year, month, refreshTrigger]);

  const loadData = async () => {
    const monthlyStats = await getMonthlyStatistics(year, month);
    setStats(monthlyStats);
    const allCategories = await getAllCategories();
    setCategories(allCategories);
  };

  const categoryMap = new Map(categories.map(c => [c.id, c]));

  // 收支柱状图数据
  const barData = {
    labels: ['收入', '支出', '余额'],
    datasets: [
      {
        data: [stats?.totalIncome || 0, stats?.totalExpense || 0, stats?.balance || 0],
        backgroundColor: ['#7dffa2', '#ffb3ae', '#b0c6ff'],
        borderRadius: 8,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#424655' },
        ticks: { color: '#c2c6d7' },
      },
      x: {
        grid: { display: false },
        ticks: { color: '#c2c6d7' },
      },
    },
  };

  // 分类饼图数据
  const expenseCategories = Object.entries(stats?.categoryBreakdown || {});
  const doughnutData = {
    labels: expenseCategories.map(([id]) => categoryMap.get(id)?.name || id),
    datasets: [
      {
        data: expenseCategories.map(([, amount]) => amount),
        backgroundColor: [
          '#b0c6ff', '#558dff', '#7dffa2', '#05e777',
          '#ffb3ae', '#ff5353', '#c2c6d7', '#8c90a0',
        ],
        borderWidth: 0,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right' as const,
        labels: { color: '#e5e2e1', font: { size: 12 } },
      },
    },
  };

  return (
    <div className="statistics-panel">
      <div className="stats-header">
        <h2>统计分析</h2>
        <div className="date-selector">
          <select value={year} onChange={(e) => setYear(parseInt(e.target.value))}>
            {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(y => (
              <option key={y} value={y}>{y}年</option>
            ))}
          </select>
          <select value={month} onChange={(e) => setMonth(parseInt(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
              <option key={m} value={m}>{m}月</option>
            ))}
          </select>
        </div>
      </div>

      {stats && (
        <>
          <div className="summary-cards">
            <div className="summary-card income">
              <span className="label">收入</span>
              <span className="amount">+¥{stats.totalIncome.toFixed(2)}</span>
            </div>
            <div className="summary-card expense">
              <span className="label">支出</span>
              <span className="amount">-¥{stats.totalExpense.toFixed(2)}</span>
            </div>
            <div className="summary-card balance">
              <span className="label">余额</span>
              <span className="amount">¥{stats.balance.toFixed(2)}</span>
            </div>
          </div>

          <div className="chart-section">
            <h3>收支概览</h3>
            <div className="chart-container">
              <Bar data={barData} options={barOptions} />
            </div>
          </div>

          {expenseCategories.length > 0 && (
            <div className="chart-section">
              <h3>支出分类</h3>
              <div className="chart-container pie-chart">
                <Doughnut data={doughnutData} options={doughnutOptions} />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StatisticsPanel;