import { useState } from 'react';
import { AlertTriangle, ArrowRight, Cpu } from 'lucide-react';
import pcbImage from '../assets/images/ty6201_pcb_architecture_1797345824144.jpg';
import { HARDWARE_COMPARISON_ROWS, REPO_SDK_MATRIX } from '../data/guideData';

interface OverviewSectionProps {
  onNavigate: (section: string) => void;
}

export function OverviewSection({ onNavigate }: OverviewSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="space-y-10">
      {/* 2-Column Hero Split with items-stretch */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
              SWRT-dev/asuswrt-bcm · Nền tảng Broadcom HND 675x
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
              Hướng dẫn biên dịch Firmware cho Tianyi TY6201
            </h1>
            <p className="max-w-xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
              Tài liệu kỹ thuật chi tiết cách chuyển đổi và biên dịch firmware từ mã nguồn{' '}
              <code className="rounded bg-slate-200/70 px-1.5 py-0.5 text-xs text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                asuswrt-bcm
              </code>{' '}
              (nhánh 24353, nền RT-AX56U) cho bo mạch Tianyi TY6201 dùng chip Broadcom BCM6755,
              nâng cấp RAM 512MB và khuếch đại 5GHz Skyworks SKY85755-11.
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>SoC BCM6755</span>
              <span aria-hidden="true">·</span>
              <span>RAM 512MB DDR3L</span>
              <span aria-hidden="true">·</span>
              <span>Flash 128MB SPI-NAND</span>
              <span aria-hidden="true">·</span>
              <span>FEM 5GHz SKY85755-11</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('generator')}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <span>Mở trình tạo cấu hình</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('environment')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <span>Chuẩn bị môi trường build</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[260px] overflow-hidden rounded-xl border border-slate-200 bg-slate-900 dark:border-slate-800">
            {!imgFailed ? (
              <img
                src={pcbImage}
                alt="Sơ đồ bo mạch kiến trúc Broadcom BCM6755 với RAM 512MB DDR3L và cụm FEM 5GHz Skyworks SKY85755"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 text-center text-slate-200">
                <Cpu className="h-10 w-10 text-blue-400" aria-hidden="true" />
                <p className="text-sm font-medium">Kiến trúc bo mạch Tianyi TY6201_BCM</p>
                <p className="text-xs text-slate-400">BCM6755 · 512MB DDR3L · SKY85755-11</p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent px-4 py-3">
              <p className="text-xs font-medium text-slate-100">
                Minh họa bố cục phần cứng: SoC BCM6755 trung tâm, cặp DDR3L 512MB và tuyến RF 5GHz SKY85755
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 4-column Key Hardware Specs Strip */}
      <section
        aria-label="Thông số phần cứng trọng tâm"
        className="grid grid-cols-1 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Vi xử lý chính</p>
          <p className="mt-1.5 font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-slate-50">
            BCM6755
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            4 nhân Cortex-A7 · 1.5 GHz · AX1800
          </p>
        </div>
        <div className="p-5 sm:border-l sm:border-slate-200 dark:sm:border-slate-800 lg:border-l-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Dung lượng RAM</p>
          <p className="mt-1.5 font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-slate-50">
            512 MB DDR3L
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Đủ ngưỡng AiMesh &amp; Software Center
          </p>
        </div>
        <div className="p-5 sm:border-t sm:border-slate-200 dark:sm:border-slate-800 lg:border-t-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">FEM 5GHz (802.11ax)</p>
          <p className="mt-1.5 font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-slate-50">
            SKY85755-11
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            PA + LNA + SPDT · Độ lợi phát 32 dB
          </p>
        </div>
        <div className="p-5 sm:border-l sm:border-t sm:border-slate-200 dark:sm:border-slate-800 lg:border-l-0 lg:border-t-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">SDK &amp; Target gốc</p>
          <p className="mt-1.5 font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-slate-50">
            5.02axhnd.675x
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Nhánh git 24353 · Cơ sở rt-ax56u
          </p>
        </div>
      </section>

      {/* Hardware Identification Safety Notice (all-around 1px border, no thick left bar) */}
      <section
        aria-label="Cảnh báo phân biệt phần cứng"
        className="flex items-start gap-3.5 rounded-xl border border-amber-300 bg-amber-50/70 p-4 text-slate-900 dark:border-amber-800/80 dark:bg-amber-950/30 dark:text-slate-100"
      >
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
        <div className="space-y-1 text-sm">
          <p className="font-semibold text-amber-950 dark:text-amber-200">
            Kiểm tra bắt buộc: Phân biệt TY6201_BCM và TY6201_RTK trước khi biên dịch &amp; nạp
          </p>
          <p className="leading-relaxed text-amber-900/90 dark:text-amber-200/85">
            Tianyi TY-6201A tồn tại hai phiên bản phần cứng hoàn toàn khác nhau: bản Broadcom (
            <code className="font-mono text-xs">TY6201_BCM</code> dùng BCM6755) và bản Realtek (
            <code className="font-mono text-xs">TY6201_RTK</code>). Hướng dẫn này chỉ áp dụng cho
            bản Broadcom. Đồng thời tuyệt đối không nạp trực tiếp file firmware ASUS RT-AX56U gốc
            qua trang quản trị nhà mạng khi chưa sao lưu toàn bộ chip SPI-NAND 128MB.
          </p>
        </div>
      </section>

      {/* Hardware Comparison Table */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
            01. Đối chiếu phần cứng: TY6201_BCM (512MB) và ASUS RT-AX56U
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Trong kho mã nguồn <code className="font-mono text-xs">SWRT-dev/asuswrt-bcm</code>,
            RT-AX56U là mẫu máy tham chiếu gần nhất vì dùng chung SoC BCM6755 và dung lượng RAM
            512MB. Bảng dưới đây tóm tắt các điểm khác biệt cần xử lý khi port.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                <th className="px-4 py-3">Thành phần</th>
                <th className="px-4 py-3">Tianyi TY6201_BCM (Mod 512MB)</th>
                <th className="px-4 py-3">ASUS RT-AX56U (Tham chiếu)</th>
                <th className="px-4 py-3">Yêu cầu xử lý khi Port</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {HARDWARE_COMPARISON_ROWS.map((row) => (
                <tr
                  key={row.component}
                  className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                >
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.component}
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{row.ty6201Bcm}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{row.rtAx56uRef}</td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{row.portingNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* SDK Matrix grounded in README.md and github-actions.yml */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
            02. Lựa chọn đúng thư mục SDK trong kho asuswrt-bcm
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Kho lưu trữ chứa nhiều nhánh SDK Broadcom khác nhau (5.02axhnd, 5.02L.07p2axhnd,
            5.02axhnd.675x, 5.04axhnd.675x). Chỉ thư mục{' '}
            <code className="font-mono text-xs">src-rt-5.02axhnd.675x</code> hỗ trợ trực tiếp họ
            BCM6755 của TY6201.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                <th className="px-4 py-3">Thư mục SDK</th>
                <th className="px-4 py-3">Nhánh Git</th>
                <th className="px-4 py-3">Target mẫu</th>
                <th className="px-4 py-3">Họ SoC</th>
                <th className="px-4 py-3">Đánh giá cho TY6201</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {REPO_SDK_MATRIX.map((item) => (
                <tr
                  key={`${item.sdkDir}-${item.branch}`}
                  className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                >
                  <td className="px-4 py-3 font-mono text-xs text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {item.sdkDir}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-blue-700 dark:text-blue-400">
                    {item.branch}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-slate-300">
                    {item.referenceModel}
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{item.soc}</td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{item.fitForTy6201}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
