import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { TROUBLESHOOTING_ITEMS } from '../data/guideData';
import {
  filterTroubleshooting,
  type TroubleshootingItem,
} from '../utils/firmwareBuilder';
import { CodeBlock } from './CodeBlock';

type CategoryFilter = 'all' | TroubleshootingItem['category'];

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'Tất cả sự cố' },
  { id: 'build', label: 'Biên dịch & Toolchain' },
  { id: 'ram', label: 'RAM 512MB & CFE' },
  { id: 'wifi', label: 'Wi-Fi & FEM' },
  { id: 'flash', label: 'Flash 128MB & Nạp' },
];

export function TroubleshootingSection() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');

  const filtered = filterTroubleshooting(TROUBLESHOOTING_ITEMS, query, category);

  const handleClear = () => {
    setQuery('');
    setCategory('all');
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
          Bước 5 · Tra cứu lỗi thực tế trên TY6201_BCM
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          Xử lý lỗi thường gặp khi biên dịch &amp; vận hành
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Tổng hợp các lỗi phổ biến nhất khi build từ{' '}
          <code className="font-mono text-xs">asuswrt-bcm</code>, nâng cấp RAM 512MB và hiệu chuẩn
          FEM SKY85755-11 kèm lệnh chẩn đoán trực tiếp.
        </p>
      </div>

      {/* Search & Category Filter Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <label htmlFor="troubleshoot-search" className="sr-only">
            Tìm kiếm lỗi theo từ khóa
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="troubleshoot-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo triệu chứng (vd: 256MB, SKY85755, symlink)..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Lọc theo nhóm lỗi">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={category === tab.id}
              onClick={() => setCategory(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                category === tab.id
                  ? 'bg-blue-700 text-white dark:bg-blue-600 dark:text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Result Counter */}
      <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400" data-testid="troubleshoot-count">
        Hiển thị {filtered.length} / {TROUBLESHOOTING_ITEMS.length} hạng mục xử lý lỗi
      </p>

      {/* Results or Empty State */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Không tìm thấy sự cố khớp với bộ lọc hiện tại
          </p>
          <p className="max-w-md text-sm text-slate-600 dark:text-slate-400">
            Hãy thử từ khóa ngắn gọn hơn như <code className="font-mono text-xs">SKY85755</code>,{' '}
            <code className="font-mono text-xs">256MB</code>,{' '}
            <code className="font-mono text-xs">symlink</code> hoặc đặt lại toàn bộ bộ lọc.
          </p>
          <button
            type="button"
            onClick={handleClear}
            className="mt-1 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            Xóa bộ lọc
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="space-y-1">
                <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                  {item.categoryLabel}
                </p>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  {item.symptom}
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-3.5 text-sm md:grid-cols-2 dark:border-slate-800">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Nguyên nhân gốc rễ
                  </p>
                  <p className="leading-relaxed text-slate-700 dark:text-slate-300">{item.cause}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Cách khắc phục
                  </p>
                  <p className="leading-relaxed text-slate-700 dark:text-slate-300">
                    {item.solution}
                  </p>
                </div>
              </div>

              {item.command ? (
                <CodeBlock title="Lệnh chẩn đoán / khắc phục" language="sh" code={item.command} />
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
