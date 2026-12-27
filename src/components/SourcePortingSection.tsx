import { useState } from 'react';
import { SOURCE_FILES_GUIDE } from '../data/guideData';
import {
  calculateMemoryBudget,
  generateTargetMakPatch,
  type FirmwareConfig,
} from '../utils/firmwareBuilder';
import { CodeBlock } from './CodeBlock';

interface SourcePortingSectionProps {
  config: FirmwareConfig;
  onUpdateConfig: (patch: Partial<FirmwareConfig>) => void;
}

export function SourcePortingSection({ config, onUpdateConfig }: SourcePortingSectionProps) {
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const budget = calculateMemoryBudget(config);
  const targetMakPatch = generateTargetMakPatch(config);
  const activeFile = SOURCE_FILES_GUIDE[activeFileIndex];

  const kernelPct = Math.round((budget.ramKernelAndWlMB / budget.ramTotalMB) * 100);
  const servicesPct = Math.round((budget.ramServicesMB / budget.ramTotalMB) * 100);

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
          Bước 2 · Cấu hình mã nguồn, RAM 512MB &amp; phân vùng SPI-NAND
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          Chuyển đổi mã nguồn từ RT-AX56U sang TY6201_BCM
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Vì TY6201_BCM dùng chung SoC BCM6755 nhưng chỉ có Flash SPI-NAND 128MB (so với 256MB của
          RT-AX56U) và lược bỏ cổng USB, bạn cần tinh gọn cờ biên dịch trong{' '}
          <code className="font-mono text-xs">target.mak</code>, giữ kích thước ảnh dưới 48MB và xác
          nhận ánh xạ bộ nhớ 512MB RAM trong Device Tree / CFE.
        </p>
      </div>

      {/* Live Memory & Flash Partition Calculator */}
      <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Phân bổ RAM 512MB &amp; Bảng phân vùng MTD SPI-NAND
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Thay đổi cấu hình phần cứng để xem tác động ngay lập tức tới dung lượng RAM dư và bảng phân vùng.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => onUpdateConfig({ ramMB: 512 })}
                className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                  config.ramMB === 512
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-50'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                RAM 512MB
              </button>
              <button
                type="button"
                onClick={() => onUpdateConfig({ ramMB: 256 })}
                className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                  config.ramMB === 256
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-50'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                RAM 256MB
              </button>
            </div>
            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => onUpdateConfig({ flashMB: 128 })}
                className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                  config.flashMB === 128
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-50'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                NAND 128MB
              </button>
              <button
                type="button"
                onClick={() => onUpdateConfig({ flashMB: 256 })}
                className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                  config.flashMB === 256
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-50'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                NAND 256MB
              </button>
            </div>
          </div>
        </div>

        {/* RAM Usage Bar */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              Ước tính tiêu thụ RAM khi hoạt động (AiMesh:{' '}
              {config.enableAiMesh ? 'Bật' : 'Tắt'} · Software Center:{' '}
              {config.enableSoftwareCenter ? 'Bật' : 'Tắt'})
            </span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              Còn trống {budget.ramFreeHeadroomMB} MB / {budget.ramTotalMB} MB (
              {budget.ramUtilizationPct}% đang dùng)
            </span>
          </div>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full bg-blue-700 dark:bg-blue-500"
              style={{ width: `${Math.min(100, kernelPct)}%` }}
              title={`Kernel & Driver BCM6755: ${budget.ramKernelAndWlMB} MB`}
            />
            <div
              className="h-full bg-sky-500 dark:bg-sky-400"
              style={{ width: `${Math.min(100 - kernelPct, servicesPct)}%` }}
              title={`Dịch vụ hệ thống & AiMesh: ${budget.ramServicesMB} MB`}
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-600 tabular-nums dark:text-slate-400">
            <span>Kernel + WL 6755: {budget.ramKernelAndWlMB} MB</span>
            <span aria-hidden="true">·</span>
            <span>Dịch vụ &amp; WebUI: {budget.ramServicesMB} MB</span>
            <span aria-hidden="true">·</span>
            <span>Dư khả dụng: {budget.ramFreeHeadroomMB} MB</span>
            <span aria-hidden="true">·</span>
            <span>Kích thước ảnh ước tính: ~{budget.estimatedImageMB} MB</span>
          </div>
        </div>

        {/* MTD Flash Partition Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                <th className="px-4 py-2.5">Phân vùng MTD</th>
                <th className="px-4 py-2.5">Địa chỉ Offset</th>
                <th className="px-4 py-2.5 text-right">Dung lượng</th>
                <th className="px-4 py-2.5">Vai trò trên TY6201_BCM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {budget.partitions.map((part) => (
                <tr key={part.name}>
                  <td className="px-4 py-2.5 font-mono text-xs font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {part.name}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
                    {part.offsetHex}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums dark:text-slate-100 whitespace-nowrap">
                    {part.sizeMB} MB
                  </td>
                  <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">{part.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Key Source Files Walkthrough */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
            Các tệp mã nguồn trọng yếu cần chỉnh sửa
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Chọn từng tệp trong cây SDK <code className="font-mono text-xs">src-rt-5.02axhnd.675x</code>{' '}
            để xem phạm vi thay đổi cần thiết.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Danh sách tệp mã nguồn">
          {SOURCE_FILES_GUIDE.map((file, index) => (
            <button
              key={file.path}
              type="button"
              role="tab"
              aria-selected={activeFileIndex === index}
              onClick={() => setActiveFileIndex(index)}
              className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeFileIndex === index
                  ? 'bg-blue-700 text-white dark:bg-blue-600'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {file.path.split('/').pop()}
            </button>
          ))}
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-1">
            <p className="font-mono text-xs text-blue-700 dark:text-blue-400">{activeFile.path}</p>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              {activeFile.role}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {activeFile.changeSummary}
            </p>
          </div>
          <CodeBlock title={activeFile.path} language="C / Makefile" code={activeFile.snippet} />
        </div>
      </section>

      {/* Auto-generated target.mak snippet synced with current config */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          Đoạn cấu hình target.mak sinh tự động theo thông số hiện tại
        </h2>
        <CodeBlock
          title="release/src-rt-5.02axhnd.675x/target.mak (bổ sung)"
          language="Makefile"
          code={targetMakPatch}
          downloadFilename="ty6201-target.mak"
        />
      </section>
    </div>
  );
}
