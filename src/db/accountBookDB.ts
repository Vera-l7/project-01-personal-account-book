import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';
import type { AccountRecord, Category } from '../types';
import { DEFAULT_CATEGORIES } from '../types';

// 数据库schema定义
interface AccountBookDB extends DBSchema {
  records: {
    key: string;
    value: AccountRecord;
    indexes: {
      'by-date': string;
      'by-type': string;
      'by-category': string;
    };
  };
  categories: {
    key: string;
    value: Category;
    indexes: {
      'by-type': string;
    };
  };
}

const DB_NAME = 'account-book-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<AccountBookDB>> | null = null;

// 获取数据库实例
export async function getDB(): Promise<IDBPDatabase<AccountBookDB>> {
  if (!dbPromise) {
    dbPromise = openDB<AccountBookDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // 创建records表
        const recordStore = db.createObjectStore('records', { keyPath: 'id' });
        recordStore.createIndex('by-date', 'date');
        recordStore.createIndex('by-type', 'type');
        recordStore.createIndex('by-category', 'category');

        // 创建categories表
        const categoryStore = db.createObjectStore('categories', { keyPath: 'id' });
        categoryStore.createIndex('by-type', 'type');
      },
    });
  }
  return dbPromise;
}

// 初始化默认分类
export async function initDefaultCategories(): Promise<void> {
  const db = await getDB();
  const existingCategories = await db.getAll('categories');
  
  if (existingCategories.length === 0) {
    for (const category of DEFAULT_CATEGORIES) {
      await db.put('categories', category);
    }
  }
}

// ========== 记账记录操作 ==========

// 添加记录
export async function addRecord(record: AccountRecord): Promise<string> {
  const db = await getDB();
  await db.put('records', record);
  return record.id;
}

// 获取所有记录
export async function getAllRecords(): Promise<AccountRecord[]> {
  const db = await getDB();
  return db.getAll('records');
}

// 按日期范围获取记录
export async function getRecordsByDateRange(startDate: string, endDate: string): Promise<AccountRecord[]> {
  const db = await getDB();
  const allRecords = await db.getAll('records');
  return allRecords.filter(r => r.date >= startDate && r.date <= endDate);
}

// 按类型获取记录
export async function getRecordsByType(type: 'income' | 'expense'): Promise<AccountRecord[]> {
  const db = await getDB();
  return db.getAllFromIndex('records', 'by-type', type);
}

// 删除记录
export async function deleteRecord(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('records', id);
}

// 更新记录
export async function updateRecord(record: AccountRecord): Promise<void> {
  const db = await getDB();
  await db.put('records', record);
}

// ========== 分类操作 ==========

// 获取所有分类
export async function getAllCategories(): Promise<Category[]> {
  const db = await getDB();
  return db.getAll('categories');
}

// 添加分类
export async function addCategory(category: Category): Promise<void> {
  const db = await getDB();
  await db.put('categories', category);
}

// 删除分类
export async function deleteCategory(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('categories', id);
}

// ========== 统计计算 ==========

// 计算月度统计
export async function getMonthlyStatistics(year: number, month: number): Promise<{
  totalIncome: number;
  totalExpense: number;
  balance: number;
  categoryBreakdown: Record<string, number>;
}> {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = `${year}-${String(month).padStart(2, '0')}-31`;
  
  const records = await getRecordsByDateRange(startDate, endDate);
  
  let totalIncome = 0;
  let totalExpense = 0;
  const categoryBreakdown: Record<string, number> = {};
  
  for (const record of records) {
    if (record.type === 'income') {
      totalIncome += record.amount;
    } else {
      totalExpense += record.amount;
      categoryBreakdown[record.category] = (categoryBreakdown[record.category] || 0) + record.amount;
    }
  }
  
  return {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    categoryBreakdown,
  };
}

// 计算年度统计
export async function getYearlyStatistics(year: number): Promise<{
  monthlyData: { month: number; income: number; expense: number }[];
  totalIncome: number;
  totalExpense: number;
}> {
  const monthlyData: { month: number; income: number; expense: number }[] = [];
  let totalIncome = 0;
  let totalExpense = 0;
  
  for (let month = 1; month <= 12; month++) {
    const stats = await getMonthlyStatistics(year, month);
    monthlyData.push({
      month,
      income: stats.totalIncome,
      expense: stats.totalExpense,
    });
    totalIncome += stats.totalIncome;
    totalExpense += stats.totalExpense;
  }
  
  return { monthlyData, totalIncome, totalExpense };
}

// 导出CSV
export async function exportToCSV(): Promise<string> {
  const records = await getAllRecords();
  const categories = await getAllCategories();
  
  const categoryMap = new Map(categories.map(c => [c.id, c.name]));
  
  const header = '日期,类型,分类,金额,备注\n';
  const rows = records.map(r => 
    `${r.date},${r.type === 'income' ? '收入' : '支出'},${categoryMap.get(r.category) || r.category},${r.amount},${r.description}`
  ).join('\n');
  
  return header + rows;
}