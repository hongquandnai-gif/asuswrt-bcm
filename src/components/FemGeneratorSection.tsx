import { useState } from 'react';
import { AlertTriangle, Info, Radio, RotateCcw } from 'lucide-react';
import skyFemImage from '../assets/images/sky85755_fem_module_1797345826176.jpg';
import { SKY85755_SPECS } from '../data/guideData';
import {
  DEFAULT_FIRMWARE_CONFIG,
  dbmToQdbm,
  generateBuildScript,
  generateSky85755NvramConfig,
  generateTargetMakPatch,
  sanitizeTargetName,
  validateHardwareProfile,
  type BuildMethod,
  type Fem24Model,
  type FirmwareBranch,
  type FirmwareConfig,
  type RegionCode,
} from '../utils/firmwareBuilder';
import { CodeBlock } from './CodeBlock';

interface FemGeneratorSectionProps {
  config: FirmwareConfig;
  onUpdateConfig: (patch: Partial<FirmwareConfig>) => void;
  onResetConfig: () => void;
}

type OutputTab = 'script' | 'nvram' | 'target';

export function FemGeneratorSection({
  config,
  onUpdateConfig,
  onResetConfig,
}: FemGeneratorSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [outputTab, setOutputTab] = useState<OutputTab>('script');

  const qdbm = dbmToQdbm(config.txPower5gDbm);
  const qdbmHex = `0x${qdbm.toString(16).padStart(2, '0')}`;
  const issues = validateHardwareProfile(config);
  const sanitizedTarget = sanitizeTargetName(config.customTargetName);

  const buildScript = generateBuildScript(config);
  const nvramConfig = generateSky85755NvramConfig(config);
  const targetMak = generateTargetMakPatch(config);

  const isDefault =
    JSON.stringify(config) === JSON.stringify(DEFAULT_FIRMWARE_CONFIG);

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
          Bước 3 · Tinh chỉnh RF Skyworks SKY85755-11 &amp; Sinh script tự động
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          Tinh chỉnh FEM SKY85755 &amp; Trình tạo cấu hình Build
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Mạch khuếch đại 5GHz <strong className="font-semibold text-slate-900 dark:text-slate-100">Skyworks SKY85755-11</strong>{' '}
          quyết định trực tiếp tầm phủ sóng và độ ổn định điều chế 1024-QAM (Wi-Fi 6). Tùy chỉnh các
          thông số bên dưới để sinh ra script biên dịch, tệp NVRAM hiệu chuẩn và đoạn cấu hình{' '}
          <code className="font-mono text-xs">target.mak</code> khớp với bo mạch TY6201 của bạn.
        </p>
      </div>

      {/* SKY85755-11 Hardware Datasheet Overview */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-5">
          <div className="relative h-full min-h-[240px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
            {!imgFailed ? (
              <img
                src={skyFemImage}
                alt="Minh họa chip khuếch đại RF 5GHz Skyworks SKY85755-11 dạng QFN 16 chân cùng đường truyền microstrip"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-2 bg-slate-900 p-6 text-center text-slate-200">
                <Radio className="h-9 w-9 text-blue-400" aria-hidden="true" />
                <p className="text-sm font-medium">Skyworks SKY85755-11 (5GHz 802.11ax FEM)</p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent px-4 py-3">
              <p className="text-xs font-medium text-slate-100">
                Skyworks SKY85755-11 · 5 GHz High-Power 802.11ax FEM (PA + LNA + SPDT)
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-1 border-b border-slate-200 pb-3 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Đặc tính điện – RF chuẩn của SKY85755-11 trên BCM6755
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Thông số tham chiếu khi thiết lập giới hạn công suất <code className="font-mono">maxp5ga0/1</code> và độ lợi ngoài <code className="font-mono">extpagain5g</code>.
            </p>
          </div>
          <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            {SKY85755_SPECS.map((spec) => (
              <div key={spec.label} className="space-y-0.5">
                <dt className="text-xs text-slate-500 dark:text-slate-400">{spec.label}</dt>
                <dd className="text-xs font-medium text-slate-900 tabular-nums dark:text-slate-100">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Interactive Configuration Form */}
      <section
        aria-label="Trình cấu hình thông số firmware TY6201"
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Bảng thông số biên dịch &amp; hiệu chuẩn RF
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Mọi thay đổi sẽ lập tức kiểm tra tính hợp lệ và cập nhật mã nguồn đầu ra bên dưới.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetConfig}
            disabled={isDefault}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Khôi phục mặc định</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {/* Build Method */}
          <div className="space-y-1.5">
            <label
              htmlFor="cfg-build-method"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Môi trường biên dịch
            </label>
            <select
              id="cfg-build-method"
              value={config.buildMethod}
              onChange={(e) => onUpdateConfig({ buildMethod: e.target.value as BuildMethod })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="ubuntu">Ubuntu 22.04 LTS x64 (Trực tiếp)</option>
              <option value="windows_wsl2">Windows 10/11 (WSL2 — Ubuntu 22.04)</option>
              <option value="docker">Docker (paldier/swrt-docker-bcm)</option>
            </select>
          </div>

          {/* Branch */}
          <div className="space-y-1.5">
            <label
              htmlFor="cfg-branch"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Nhánh mã nguồn asuswrt-bcm
            </label>
            <select
              id="cfg-branch"
              value={config.branch}
              onChange={(e) => onUpdateConfig({ branch: e.target.value as FirmwareBranch })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="24353">24353 — RT-AX56U (Chuẩn 512MB)</option>
              <option value="386">386 — RT-AX55 (Bản gọn nhẹ)</option>
            </select>
          </div>

          {/* Region */}
          <div className="space-y-1.5">
            <label
              htmlFor="cfg-region"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Mã vùng không dây (ccode)
            </label>
            <select
              id="cfg-region"
              value={config.region}
              onChange={(e) => onUpdateConfig({ region: e.target.value as RegionCode })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="AU">AU — Úc (Cân bằng &amp; ổn định)</option>
              <option value="US">US — Hoa Kỳ (Đủ kênh 5GHz)</option>
              <option value="CN">CN — Trung Quốc (Mặc định)</option>
              <option value="#a">#a — Toàn vùng (regrev=0)</option>
            </select>
          </div>

          {/* RAM */}
          <div className="space-y-1.5">
            <label
              htmlFor="cfg-ram"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Dung lượng RAM trên bo mạch
            </label>
            <select
              id="cfg-ram"
              value={config.ramMB}
              onChange={(e) =>
                onUpdateConfig({ ramMB: Number(e.target.value) as 512 | 256 })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value={512}>512 MB DDR3L (Đã nâng cấp)</option>
              <option value={256}>256 MB DDR3L (Nguyên bản)</option>
            </select>
          </div>

          {/* Flash */}
          <div className="space-y-1.5">
            <label
              htmlFor="cfg-flash"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Chip SPI-NAND Flash
            </label>
            <select
              id="cfg-flash"
              value={config.flashMB}
              onChange={(e) =>
                onUpdateConfig({ flashMB: Number(e.target.value) as 128 | 256 })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value={128}>128 MB SPI-NAND (Mặc định)</option>
              <option value={256}>256 MB SPI-NAND (Mở rộng)</option>
            </select>
          </div>

          {/* 2.4GHz Companion FEM */}
          <div className="space-y-1.5">
            <label
              htmlFor="cfg-fem24"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              FEM 2.4GHz đi kèm SKY85755
            </label>
            <select
              id="cfg-fem24"
              value={config.fem24g}
              onChange={(e) => onUpdateConfig({ fem24g: e.target.value as Fem24Model })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="SKY85331-11">Skyworks SKY85331-11 (Phổ biến)</option>
              <option value="RTC7646">Richwave RTC7646 (Lô đầu)</option>
            </select>
          </div>
        </div>

        {/* TX Power Slider & Target Name */}
        <div className="grid grid-cols-1 gap-6 border-t border-slate-200 pt-5 md:grid-cols-2 dark:border-slate-800">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="cfg-txpower"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Giới hạn công suất 5GHz SKY85755-11 (maxp5ga0/1)
              </label>
              <span
                className="font-mono text-xs font-semibold text-blue-700 tabular-nums dark:text-blue-400"
                data-testid="tx-power-readout"
              >
                {config.txPower5gDbm} dBm · {qdbm} qdBm · {qdbmHex}
              </span>
            </div>
            <input
              id="cfg-txpower"
              type="range"
              min={16}
              max={26}
              step={1}
              value={config.txPower5gDbm}
              onChange={(e) => onUpdateConfig({ txPower5gDbm: Number(e.target.value) })}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-blue-700 dark:bg-slate-700 dark:accent-blue-500"
            />
            <div className="flex justify-between font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              <span>16 dBm (Tiết kiệm)</span>
              <span>20–23 dBm (Tối ưu 11ax)</span>
              <span>26 dBm (Rủi ro EVM)</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="cfg-target-name"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Tên Target tùy biến trong Makefile
            </label>
            <input
              id="cfg-target-name"
              type="text"
              value={config.customTargetName}
              onChange={(e) => onUpdateConfig({ customTargetName: e.target.value })}
              placeholder="ty6201_bcm"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Tên chuẩn hóa khi gọi lệnh:{' '}
              <code className="font-mono text-slate-800 dark:text-slate-200">
                make {sanitizedTarget}
              </code>
            </p>
          </div>
        </div>

        {/* Feature Toggles */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={config.enableAiMesh}
              onChange={(e) => onUpdateConfig({ enableAiMesh: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-2 focus:ring-blue-600 dark:border-slate-600 dark:bg-slate-800"
            />
            <span>Bật ASUS AiMesh (AMAS=y)</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={config.enableSoftwareCenter}
              onChange={(e) => onUpdateConfig({ enableSoftwareCenter: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-2 focus:ring-blue-600 dark:border-slate-600 dark:bg-slate-800"
            />
            <span>Tích hợp Software Center</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={config.enableIpv6}
              onChange={(e) => onUpdateConfig({ enableIpv6: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-2 focus:ring-blue-600 dark:border-slate-600 dark:bg-slate-800"
            />
            <span>Hỗ trợ IPv6 (IPV6SUPP=y)</span>
          </label>
        </div>

        {/* Live Validation Alerts */}
        {issues.length > 0 ? (
          <div className="space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-800" data-testid="validation-alerts">
            {issues.map((issue) => (
              <div
                key={issue.id}
                className={`flex items-start gap-3 rounded-lg border p-3.5 text-xs sm:text-sm ${
                  issue.severity === 'warning' || issue.severity === 'error'
                    ? 'border-amber-300 bg-amber-50/70 text-amber-950 dark:border-amber-800/80 dark:bg-amber-950/30 dark:text-amber-100'
                    : 'border-blue-200 bg-blue-50/70 text-blue-950 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-100'
                }`}
              >
                {issue.severity === 'warning' || issue.severity === 'error' ? (
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400"
                    aria-hidden="true"
                  />
                ) : (
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400"
                    aria-hidden="true"
                  />
                )}
                <div className="space-y-0.5">
                  <p className="font-semibold">
                    {issue.severity === 'warning' ? 'Cảnh báo: ' : 'Lưu ý: '}
                    {issue.title}
                  </p>
                  <p className="leading-relaxed opacity-90">{issue.detail}</p>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      {/* Output Code Tabs */}
      <section className="space-y-4">
        <div
          role="tablist"
          aria-label="Chọn tệp đầu ra được sinh tự động"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900"
        >
          <button
            type="button"
            role="tab"
            aria-selected={outputTab === 'script'}
            onClick={() => setOutputTab('script')}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              outputTab === 'script'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Script biên dịch (.sh)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={outputTab === 'nvram'}
            onClick={() => setOutputTab('nvram')}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              outputTab === 'nvram'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Hiệu chuẩn FEM SKY85755 (NVRAM)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={outputTab === 'target'}
            onClick={() => setOutputTab('target')}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              outputTab === 'target'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Bản vá target.mak
          </button>
        </div>

        {outputTab === 'script' ? (
          <CodeBlock
            title={`build-${sanitizedTarget}-${config.buildMethod}.sh`}
            language="bash"
            code={buildScript}
            downloadFilename={`build-${sanitizedTarget}-${config.buildMethod}.sh`}
          />
        ) : outputTab === 'nvram' ? (
          <CodeBlock
            title={`nvram-sky85755-${config.region.replace('#', 'all')}.sh`}
            language="sh"
            code={nvramConfig}
            downloadFilename={`nvram-sky85755-${config.region.replace('#', 'all')}.sh`}
          />
        ) : (
          <CodeBlock
            title={`target-${sanitizedTarget}.mak`}
            language="Makefile"
            code={targetMak}
            downloadFilename={`target-${sanitizedTarget}.mak`}
          />
        )}
      </section>
    </div>
  );
}
