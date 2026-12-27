import { useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { BUILD_CHECKLIST, type ChecklistStep } from '../data/guideData';
import type { BuildMethod } from '../utils/firmwareBuilder';
import { CodeBlock } from './CodeBlock';

interface EnvironmentSectionProps {
  buildMethod: BuildMethod;
  onChangeBuildMethod: (method: BuildMethod) => void;
  completedIds: string[];
  onToggleStep: (id: string) => void;
  onResetChecklist: () => void;
}

const UBUNTU_DEPS_CMD = `sudo apt-get update
sudo apt-get -y install build-essential asciidoc binutils bison bzip2 gawk gettext git \\
  libncurses5-dev libz-dev patch python3 unzip zlib1g-dev lib32gcc-s1 libc6-dev-i386 \\
  subversion flex uglifyjs gcc-multilib p7zip p7zip-full msmtp libssl-dev texinfo \\
  libglib2.0-dev xmlto qemu-utils upx libelf-dev autoconf automake libtool autopoint \\
  device-tree-compiler g++-multilib antlr3 gperf wget libncurses5 libelf1 lib32z1 \\
  lib32stdc++6 gtk-doc-tools intltool binutils-dev cmake lzma liblzma-dev uuid-dev \\
  liblzo2-dev xsltproc dos2unix docbook-xsl sharutils autogen shtool gengetopt \\
  libltdl-dev libtool-bin pkg-config libsysfs-dev`;

const TOOLCHAIN_SYMLINK_CMD = `git clone https://github.com/SWRT-dev/asuswrt-bcm.git
git clone https://github.com/SWRT-dev/bcmhnd-toolchains.git

cd bcmhnd-toolchains
sudo mkdir -p /opt/toolchains /projects/bca/tools/linux/bin

# Đã sửa lỗi thiếu dấu '/' ở dòng 75 README gốc cho crosstools-arm-gcc-5.5
for tc in \\
  crosstools-aarch64-gcc-5.3-linux-4.1-glibc-2.22-binutils-2.25 \\
  crosstools-arm-gcc-5.3-linux-4.1-glibc-2.22-binutils-2.25 \\
  crosstools-aarch64-gcc-5.3-linux-4.1-glibc-2.24-binutils-2.25 \\
  crosstools-aarch64-gcc-5.5-linux-4.1-glibc-2.26-binutils-2.28.1 \\
  crosstools-arm-gcc-5.3-linux-4.1-glibc-2.24-binutils-2.25 \\
  crosstools-arm-gcc-5.5-linux-4.1-glibc-2.26-binutils-2.28.1 \\
  crosstools-gcc-5.3-linux-4.1-uclibc-1.0.12-glibc-2.24-binutils-2.25 \\
  crosstools-aarch64-gcc-9.2-linux-4.19-glibc-2.30-binutils-2.32 \\
  crosstools-arm-gcc-9.2-linux-4.19-glibc-2.30-binutils-2.32; do
  sudo ln -sf "$(pwd)/\${tc}" /opt/toolchains/
done

sudo ln -sf "$(pwd)/hndtools-armeabi-2013.11" /projects/bca/tools/linux/
sudo ln -sf "$(pwd)/fwtag.ini" /projects/bca/tools/linux/bin/
sudo ln -sf /projects/bca/ /projects/hnd/
chsh -s /bin/bash
sudo ln -sf /bin/bash /bin/sh`;

const DOCKER_SETUP_CMD = `# Sử dụng image Docker chính thức từ .github/workflows/github-actions.yml
docker pull paldier/swrt-docker-bcm:latest

mkdir -p ~/swrt-build && cd ~/swrt-build
git clone https://github.com/SWRT-dev/asuswrt-bcm.git
cd asuswrt-bcm && git checkout 24353

# Khởi chạy shell biên dịch bên trong container với user docker (không dùng root)
docker run --rm -it \\
  --user docker \\
  -v ~/swrt-build/asuswrt-bcm:/project/asuswrt-bcm \\
  paldier/swrt-docker-bcm:latest \\
  bash -c "sudo /home/docker/envs/bcm.sh && cd /project/asuswrt-bcm/release/src-rt-5.02axhnd.675x && exec bash"`;

const WINDOWS_POWERSHELL_CMD = `# Mở Windows PowerShell bằng quyền Administrator (Run as Administrator)
# 1. Cài đặt WSL2 và phân phối Ubuntu 22.04 LTS
wsl --install -d Ubuntu-22.04

# 2. Tạo file cấu hình giới hạn RAM/CPU cho WSL2 (%UserProfile%\\.wslconfig)
# Tránh lỗi OOM (cc1plus killed) khi biên dịch nhân Linux 4.1
@"
[wsl2]
memory=8GB
processors=4
swap=4GB
"@ | Set-Content -Encoding ASCII "$env:USERPROFILE\\.wslconfig"

# 3. Khởi động lại WSL2 để áp dụng .wslconfig
wsl --shutdown`;

const WINDOWS_WSL_CONF_CMD = `# Chạy bên trong cửa sổ Ubuntu 22.04 (WSL2) — dùng tài khoản user thường đã tạo
# 1. Tắt tự động nạp Windows PATH (tránh lỗi khoảng trắng 'Program Files' trong Makefile)
sudo tee /etc/wsl.conf > /dev/null <<'EOF'
[boot]
systemd=true

[interop]
appendWindowsPath=false
EOF

# 2. Cấu hình Git giữ nguyên định dạng xuống dòng LF chuẩn Linux
git config --global core.autocrlf input

# Sau đó quay lại PowerShell chạy "wsl --shutdown" rồi mở lại Ubuntu 22.04!`;

const WINDOWS_WSL_BUILD_CMD = `# Kiểm tra lại PATH đã sạch (không còn /mnt/c/Windows) và vị trí đang nằm trên ext4
echo "$PATH"
mkdir -p ~/swrt-ty6201-build && cd ~/swrt-ty6201-build
df -T .   # Cột Type phải hiển thị ext4 (TUYỆT ĐỐI không dùng /mnt/c/)

# Cài hỗ trợ 32-bit + thư viện biên dịch và tải mã nguồn
sudo dpkg --add-architecture i386
sudo apt-get update
sudo apt-get -y install build-essential asciidoc binutils bison bzip2 gawk gettext git \\
  libncurses5-dev libz-dev patch python3 unzip zlib1g-dev lib32gcc-s1 libc6-dev-i386 \\
  subversion flex uglifyjs gcc-multilib p7zip p7zip-full msmtp libssl-dev texinfo \\
  libglib2.0-dev xmlto qemu-utils upx libelf-dev autoconf automake libtool autopoint \\
  device-tree-compiler g++-multilib antlr3 gperf wget libncurses5 libelf1 lib32z1 \\
  lib32stdc++6 gtk-doc-tools intltool binutils-dev cmake lzma liblzma-dev uuid-dev \\
  liblzo2-dev xsltproc dos2unix docbook-xsl sharutils autogen shtool gengetopt \\
  libltdl-dev libtool-bin pkg-config libsysfs-dev

git clone https://github.com/SWRT-dev/asuswrt-bcm.git
git clone https://github.com/SWRT-dev/bcmhnd-toolchains.git

# Sau khi biên dịch xong, sao chép file firmware sang ổ C: để nạp bằng CFE MiniWeb / CH341A
mkdir -p /mnt/c/TY6201_Firmware
cp -v ~/swrt-ty6201-build/asuswrt-bcm/release/src-rt-5.02axhnd.675x/image/*.w /mnt/c/TY6201_Firmware/ 2>/dev/null || true`;

type PhaseFilter = 'all' | ChecklistStep['phase'];

export function EnvironmentSection({
  buildMethod,
  onChangeBuildMethod,
  completedIds,
  onToggleStep,
  onResetChecklist,
}: EnvironmentSectionProps) {
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>('all');

  const filteredSteps =
    phaseFilter === 'all'
      ? BUILD_CHECKLIST
      : BUILD_CHECKLIST.filter((step) => step.phase === phaseFilter);

  const completedCount = completedIds.length;
  const totalCount = BUILD_CHECKLIST.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
          Bước 1 · Môi trường biên dịch &amp; Toolchain Broadcom HND
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          Chuẩn bị môi trường biên dịch asuswrt-bcm
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Bạn có thể biên dịch trực tiếp trên Ubuntu 22.04 LTS x64, chạy trên{' '}
          <strong className="font-semibold text-slate-900 dark:text-slate-100">Windows 10/11 qua WSL2</strong>{' '}
          (Ubuntu 22.04), hoặc dùng container Docker{' '}
          <code className="font-mono text-xs">paldier/swrt-docker-bcm:latest</code>. Tất cả phương án
          đều yêu cầu tài khoản thường (non-root), tối thiểu 40GB đĩa trống và 8GB RAM.
        </p>
      </div>

      {/* Method Selector */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Chọn phương pháp thiết lập môi trường"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900"
          >
            <button
              type="button"
              role="tab"
              aria-selected={buildMethod === 'ubuntu'}
              onClick={() => onChangeBuildMethod('ubuntu')}
              className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${
                buildMethod === 'ubuntu'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              Ubuntu 22.04 LTS (Trực tiếp)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={buildMethod === 'windows_wsl2'}
              onClick={() => onChangeBuildMethod('windows_wsl2')}
              className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${
                buildMethod === 'windows_wsl2'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              Windows 10/11 (WSL2)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={buildMethod === 'docker'}
              onClick={() => onChangeBuildMethod('docker')}
              className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${
                buildMethod === 'docker'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              Docker (paldier/swrt-docker-bcm)
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Yêu cầu tối thiểu: 4 vCPU · 8 GB RAM · 40 GB SSD trống · Non-root user
          </p>
        </div>

        {buildMethod === 'ubuntu' ? (
          <div className="space-y-6">
            <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50/70 p-4 text-sm dark:border-amber-800/80 dark:bg-amber-950/30">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-semibold text-amber-950 dark:text-amber-200">
                  Lưu ý quan trọng về README gốc của asuswrt-bcm
                </p>
                <p className="text-amber-900/90 dark:text-amber-200/85">
                  1) Tuyệt đối không chạy <code className="font-mono text-xs">git clone</code> hoặc{' '}
                  <code className="font-mono text-xs">make</code> bằng tài khoản root. 2) Dòng 75
                  trong README gốc bị thiếu dấu <code className="font-mono text-xs">/</code> giữa{' '}
                  <code className="font-mono text-xs">$(pwd)</code> và{' '}
                  <code className="font-mono text-xs">crosstools-arm-gcc-5.5</code> — lệnh bên dưới
                  đã khắc phục sẵn lỗi này.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                1.1. Cài đặt các gói thư viện bắt buộc trên Ubuntu 22.04 LTS x64
              </h2>
              <CodeBlock
                title="install-deps-ubuntu22.sh"
                language="bash"
                code={UBUNTU_DEPS_CMD}
              />
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                1.2. Tải mã nguồn &amp; liên kết bộ Toolchain Broadcom HND
              </h2>
              <CodeBlock
                title="setup-bcmhnd-toolchains.sh"
                language="bash"
                code={TOOLCHAIN_SYMLINK_CMD}
                downloadFilename="setup-bcmhnd-toolchains.sh"
              />
            </div>
          </div>
        ) : buildMethod === 'windows_wsl2' ? (
          <div className="space-y-6">
            <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50/70 p-4 text-sm dark:border-amber-800/80 dark:bg-amber-950/30">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-semibold text-amber-950 dark:text-amber-200">
                  3 quy tắc bắt buộc khi biên dịch asuswrt-bcm trên Windows 10/11 (WSL2)
                </p>
                <p className="leading-relaxed text-amber-900/90 dark:text-amber-200/85">
                  1) Không biên dịch trực tiếp trên <code className="font-mono text-xs">/mnt/c/</code>{' '}
                  (NTFS không phân biệt hoa/thường gây lỗi đè file header kernel và chậm gấp 5–10 lần)
                  — luôn clone trong <code className="font-mono text-xs">~/</code> (ext4). 2) Tắt{' '}
                  <code className="font-mono text-xs">appendWindowsPath</code> để tránh đường dẫn{' '}
                  <code className="font-mono text-xs">Program Files</code> chứa khoảng trắng làm vỡ
                  Makefile. 3) Cấp tối thiểu 8GB RAM trong{' '}
                  <code className="font-mono text-xs">.wslconfig</code> và giữ định dạng xuống dòng LF.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                1.1. Cài WSL2 Ubuntu 22.04 LTS &amp; cấp RAM trong PowerShell (Admin)
              </h2>
              <CodeBlock
                title="setup-wsl2-windows.ps1"
                language="powershell"
                code={WINDOWS_POWERSHELL_CMD}
                downloadFilename="setup-wsl2-windows.ps1"
              />
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                1.2. Cách ly biến PATH Windows &amp; chuẩn hóa LF trong Ubuntu WSL2
              </h2>
              <CodeBlock
                title="configure-wsl-conf.sh"
                language="bash"
                code={WINDOWS_WSL_CONF_CMD}
              />
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                1.3. Cài thư viện 32-bit/64-bit trên ext4 &amp; xuất file firmware về ổ C:
              </h2>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Sau khi cài gói phụ thuộc và tạo symlink toolchain (dùng cùng bước liên kết{' '}
                <code className="font-mono">/opt/toolchains</code> ở tab Ubuntu hoặc xuất script trọn
                gói ở mục 03), bạn có thể mở trực tiếp thư mục đầu ra trong Windows File Explorer tại{' '}
                <code className="font-mono">\\wsl$\Ubuntu-22.04\home\&lt;user&gt;\swrt-ty6201-build</code>{' '}
                hoặc sao chép sang <code className="font-mono">C:\TY6201_Firmware\</code>.
              </p>
              <CodeBlock
                title="wsl2-deps-and-export.sh"
                language="bash"
                code={WINDOWS_WSL_BUILD_CMD}
                downloadFilename="wsl2-deps-and-export.sh"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Phương án Docker hoạt động trên cả Linux lẫn Windows (qua Docker Desktop bật WSL2 backend), giúp loại bỏ toàn bộ xung đột thư viện 32-bit (<code className="font-mono text-xs">lib32stdc++6</code>, Python 2/3) và tự động cấu hình <code className="font-mono text-xs">/opt/toolchains</code> thông qua script <code className="font-mono text-xs">/home/docker/envs/bcm.sh</code>.
            </p>
            <CodeBlock
              title="docker-swrt-env.sh"
              language="bash"
              code={DOCKER_SETUP_CMD}
              downloadFilename="docker-swrt-env.sh"
            />
          </div>
        )}
      </section>

      {/* Interactive Pre-Build Checklist */}
      <section className="space-y-4 border-t border-slate-200 pt-8 dark:border-slate-800">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
              Bảng kiểm tra tiến độ kỹ thuật (Lưu tự động)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Đánh dấu từng bước đã xác minh trên máy build và router TY6201 trước khi tiến hành nạp.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span
              className="font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100"
              data-testid="checklist-progress-text"
            >
              {completedCount}/{totalCount} hoàn thành ({progressPct}%)
            </span>
            <button
              type="button"
              onClick={onResetChecklist}
              disabled={completedCount === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Đặt lại</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Tiến độ hoàn thành bảng kiểm tra"
        >
          <div
            className="h-full rounded-full bg-blue-700 transition-all duration-200 dark:bg-blue-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Phase Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'Môi trường', 'Mã nguồn', 'Phần cứng & Nạp'] as const).map((phase) => (
            <button
              key={phase}
              type="button"
              onClick={() => setPhaseFilter(phase)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                phaseFilter === phase
                  ? 'bg-blue-700 text-white dark:bg-blue-600 dark:text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {phase === 'all' ? 'Tất cả hạng mục' : phase}
            </button>
          ))}
        </div>

        {/* Checklist Items */}
        <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {filteredSteps.map((step) => {
            const isChecked = completedIds.includes(step.id);
            return (
              <label
                key={step.id}
                htmlFor={`step-${step.id}`}
                className="flex cursor-pointer items-start gap-3.5 px-4 py-3.5 transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
              >
                <input
                  id={`step-${step.id}`}
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggleStep(step.id)}
                  className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-700 focus:ring-2 focus:ring-blue-600 dark:border-slate-600 dark:bg-slate-800"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span
                      className={`text-sm font-medium ${
                        isChecked
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {step.title}
                    </span>
                    <span className="text-xs text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{step.phase}</span>
                    {step.critical ? (
                      <>
                        <span className="text-xs text-slate-400" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
                          Bắt buộc kiểm tra
                        </span>
                      </>
                    ) : null}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {step.detail}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </section>
    </div>
  );
}
