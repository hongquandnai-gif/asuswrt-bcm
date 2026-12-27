export type BuildMethod = 'ubuntu' | 'docker' | 'windows_wsl2';
export type FirmwareBranch = '24353' | '386';
export type RegionCode = 'CN' | 'US' | 'AU' | '#a';
export type Fem24Model = 'SKY85331-11' | 'RTC7646';

export interface FirmwareConfig {
  buildMethod: BuildMethod;
  branch: FirmwareBranch;
  ramMB: 512 | 256;
  flashMB: 128 | 256;
  fem5g: 'SKY85755-11';
  fem24g: Fem24Model;
  region: RegionCode;
  txPower5gDbm: number;
  enableAiMesh: boolean;
  enableSoftwareCenter: boolean;
  enableIpv6: boolean;
  customTargetName: string;
}

export interface ValidationIssue {
  id: string;
  severity: 'error' | 'warning' | 'info';
  title: string;
  detail: string;
}

export interface FlashPartition {
  name: string;
  offsetHex: string;
  sizeMB: number;
  purpose: string;
}

export interface MemoryBudget {
  ramTotalMB: number;
  ramKernelAndWlMB: number;
  ramServicesMB: number;
  ramFreeHeadroomMB: number;
  ramUtilizationPct: number;
  flashTotalMB: number;
  estimatedImageMB: number;
  partitions: FlashPartition[];
}

export interface TroubleshootingItem {
  id: string;
  category: 'build' | 'ram' | 'wifi' | 'flash';
  categoryLabel: string;
  symptom: string;
  cause: string;
  solution: string;
  command?: string;
}

export const DEFAULT_FIRMWARE_CONFIG: FirmwareConfig = {
  buildMethod: 'ubuntu',
  branch: '24353',
  ramMB: 512,
  flashMB: 128,
  fem5g: 'SKY85755-11',
  fem24g: 'SKY85331-11',
  region: 'AU',
  txPower5gDbm: 23,
  enableAiMesh: true,
  enableSoftwareCenter: true,
  enableIpv6: true,
  customTargetName: 'ty6201_bcm',
};

export function sanitizeTargetName(input: string): string {
  const normalized = input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^[_-]+|[_-]+$/g, '');
  return normalized.length > 0 ? normalized.slice(0, 32) : 'ty6201_bcm';
}

export function dbmToQdbm(dbm: number): number {
  const clamped = Math.max(10, Math.min(28, dbm));
  return Math.round(clamped * 4);
}

export function getRegionRegrev(region: RegionCode): number {
  switch (region) {
    case 'CN':
      return 38;
    case 'US':
      return 0;
    case 'AU':
      return 0;
    case '#a':
      return 0;
  }
}

export function validateHardwareProfile(config: FirmwareConfig): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (config.txPower5gDbm > 24) {
    issues.push({
      id: 'sky85755-evm-ceiling',
      severity: 'warning',
      title: 'Công suất 5GHz vượt ngưỡng tuyến tính của SKY85755-11',
      detail:
        'SKY85755-11 đạt độ tuyến tính tối ưu cho 802.11ax (1024-QAM / MCS11) ở mức 20–23 dBm (tối đa 24 dBm / 96 qdBm). Đặt trên 24 dBm dễ gây méo tín hiệu (EVM cao), rớt tốc độ PHY và nóng IC PA.',
    });
  }

  if (config.txPower5gDbm < 17) {
    issues.push({
      id: 'sky85755-low-tx',
      severity: 'info',
      title: 'Công suất 5GHz đang ở mức tiết kiệm',
      detail:
        'Mức dưới 17 dBm phù hợp cho căn hộ nhỏ hoặc giảm nhiễu đồng kênh, nhưng chưa tận dụng hết độ lợi khuếch đại 32 dB của FEM SKY85755-11.',
    });
  }

  if (config.ramMB === 256 && (config.enableAiMesh || config.enableSoftwareCenter)) {
    issues.push({
      id: 'ram-256-oom',
      severity: 'warning',
      title: 'RAM 256MB dễ thiếu bộ nhớ khi bật AiMesh / Software Center',
      detail:
        'Nhánh 24353 (gốc RT-AX56U) được thiết kế cho 512MB RAM. Trên bo mạch chỉ có 256MB RAM gốc, nên tắt AiMesh hoặc nâng cấp phần cứng lên chip DDR3L 512MB trước khi nạp.',
    });
  }

  if (config.flashMB === 128 && config.enableAiMesh && config.enableSoftwareCenter) {
    issues.push({
      id: 'nand-128-budget',
      severity: 'info',
      title: 'Lưu ý ngân sách phân vùng trên SPI-NAND 128MB',
      detail:
        'TY6201 dùng SPI-NAND 128MB (bằng một nửa RT-AX56U 256MB). Hãy giữ dung lượng ảnh rootfs dưới 48MB và cấu hình JFFS2 gọn để tránh tràn phân vùng khi cài thêm plugin.',
    });
  }

  if (config.branch === '386' && config.enableAiMesh) {
    issues.push({
      id: 'branch-386-aimesh',
      severity: 'warning',
      title: 'Nhánh 386 (RT-AX55) hạn chế tính năng AiMesh so với nhánh 24353',
      detail:
        'Để khai thác đầy đủ RAM 512MB và AiMesh ổn định trên BCM6755, nên chọn nhánh 24353 (cơ sở RT-AX56U).',
    });
  }

  if (config.region === '#a') {
    issues.push({
      id: 'region-all',
      severity: 'info',
      title: 'Mã vùng #a yêu cầu regrev=0 và kiểm tra kênh DFS',
      detail:
        'Khi mở khóa toàn vùng (#a), cần đảm bảo regrev=0 và giữ lại bảng hiệu chuẩn PA gốc của TY6201 để tránh lệch vòng hồi tiếp công suất (Closed-Loop Power Control).',
    });
  }

  return issues;
}

export function calculateMemoryBudget(config: FirmwareConfig): MemoryBudget {
  const ramKernelAndWlMB = 118;
  const ramServicesMB =
    46 +
    (config.enableAiMesh ? 58 : 0) +
    (config.enableSoftwareCenter ? 44 : 0) +
    (config.enableIpv6 ? 8 : 0);
  const ramUsed = ramKernelAndWlMB + ramServicesMB;
  const ramFreeHeadroomMB = Math.max(0, config.ramMB - ramUsed);
  const ramUtilizationPct = Math.min(100, Math.round((ramUsed / config.ramMB) * 100));

  const estimatedImageMB =
    34 +
    (config.enableAiMesh ? 6 : 0) +
    (config.enableSoftwareCenter ? 5 : 0) +
    (config.branch === '24353' ? 2 : 0);

  const partitions: FlashPartition[] =
    config.flashMB === 128
      ? [
          { name: 'mtd0 / loader (CFE)', offsetHex: '0x00000000', sizeMB: 2, purpose: 'Bootloader CFE + tham số MCB RAM 512MB' },
          { name: 'mtd1 / nvram & misc', offsetHex: '0x00200000', sizeMB: 2, purpose: 'Biến NVRAM, MAC, bảng hiệu chuẩn RF SKY85755' },
          { name: 'mtd2 / bootfs1 + rootfs1', offsetHex: '0x00400000', sizeMB: 52, purpose: 'Nhân Linux 4.1 + Driver BCM6755 + SquashFS' },
          { name: 'mtd3 / bootfs2 + rootfs2', offsetHex: '0x03800000', sizeMB: 52, purpose: 'Phân vùng dự phòng Dual-Image (A/B failover)' },
          { name: 'mtd4 / jffs2 (data)', offsetHex: '0x06C00000', sizeMB: 20, purpose: 'Cấu hình người dùng, script khởi động, Software Center' },
        ]
      : [
          { name: 'mtd0 / loader (CFE)', offsetHex: '0x00000000', sizeMB: 4, purpose: 'Bootloader CFE + tham số MCB RAM 512MB' },
          { name: 'mtd1 / nvram & misc', offsetHex: '0x00400000', sizeMB: 4, purpose: 'Biến NVRAM, MAC, bảng hiệu chuẩn RF SKY85755' },
          { name: 'mtd2 / bootfs1 + rootfs1', offsetHex: '0x00800000', sizeMB: 96, purpose: 'Nhân Linux 4.1 + Driver BCM6755 + SquashFS' },
          { name: 'mtd3 / bootfs2 + rootfs2', offsetHex: '0x06800000', sizeMB: 96, purpose: 'Phân vùng dự phòng Dual-Image (A/B failover)' },
          { name: 'mtd4 / jffs2 (data)', offsetHex: '0x0C800000', sizeMB: 56, purpose: 'Không gian mở rộng JFFS2 & gói Entware' },
        ];

  return {
    ramTotalMB: config.ramMB,
    ramKernelAndWlMB,
    ramServicesMB,
    ramFreeHeadroomMB,
    ramUtilizationPct,
    flashTotalMB: config.flashMB,
    estimatedImageMB,
    partitions,
  };
}

export function generateTargetMakPatch(config: FirmwareConfig): string {
  const target = sanitizeTargetName(config.customTargetName);
  const baseModel = config.branch === '24353' ? 'RT-AX56U' : 'RT-AX55';
  const baseTargetLower = config.branch === '24353' ? 'rt-ax56u' : 'rt-ax55';

  return `# Bổ sung vào: release/src-rt-5.02axhnd.675x/target.mak
# Kế thừa nền tảng Broadcom BCM6755 từ ${baseModel} (nhánh ${config.branch})

export ${target.toUpperCase()} := $(${baseModel}_BASE)
export ${target.toUpperCase()} += \\
\tBUILD_NAME="${target.toUpperCase()}" \\
\tMODEL_NAME="TY6201_BCM" \\
\tBCM6755=y \\
\tRAM_${config.ramMB}M=y \\
\tNAND_${config.flashMB}M=y \\
\tFEM_5G_SKY85755=y \\
\tFEM_2G_${config.fem24g.replace(/[^A-Z0-9]/gi, '_').toUpperCase()}=y \\
\tAMAS=${config.enableAiMesh ? 'y' : 'n'} \\
\tSWRT_SOFTCENTER=${config.enableSoftwareCenter ? 'y' : 'n'} \\
\tIPV6SUPP=${config.enableIpv6 ? 'y' : 'n'}

# Quy tắc gọi build trong release/src-rt-5.02axhnd.675x/Makefile:
${target}:
\t@$(MAKE) bin \\
\t\tB="${target.toUpperCase()}" \\
\t\tBASE_TARGET="${baseTargetLower}" \\
\t\tEXTRACFLAGS="-DTY6201_BCM -DRAM_${config.ramMB}M -DFEM_SKY85755"`;
}

export function generateSky85755NvramConfig(config: FirmwareConfig): string {
  const qdbm = dbmToQdbm(config.txPower5gDbm);
  const qdbmHex = `0x${qdbm.toString(16).padStart(2, '0')}`;
  const regrev = getRegionRegrev(config.region);

  return `#!/bin/sh
# Cấu hình NVRAM & hiệu chuẩn RF cho Tianyi TY6201_BCM (BCM6755 + SKY85755-11)
# QUAN TRỌNG: Luôn sao lưu mtd0/mtd1 (CFE & factory NVRAM) trước khi thay đổi!

# 1. Kiểm tra bộ nhớ RAM thực tế kernel nhận diện (kỳ vọng ~${config.ramMB}MB)
free -m
grep -i MemTotal /proc/meminfo

# 2. Cấu hình mã vùng không dây (Country Code / RegRev)
nvram set 0:ccode=${config.region}
nvram set 0:regrev=${regrev}
nvram set 1:ccode=${config.region}
nvram set 1:regrev=${regrev}
nvram set wl0_country_code=${config.region}
nvram set wl1_country_code=${config.region}
nvram set wl0_country_rev=${regrev}
nvram set wl1_country_rev=${regrev}

# 3. Tham số FEM 5GHz Skyworks SKY85755-11 (2x2 802.11ax, tích hợp PA + LNA + SPDT)
# Lưu ý: Giữ nguyên hệ số pa5ga0/pa5ga1 đã hiệu chuẩn theo từng bo mạch từ dump gốc!
nvram set 1:femctrl=2
nvram set 1:extpagain5g=2
nvram set 1:maxp5ga0=${qdbmHex},${qdbmHex},${qdbmHex},${qdbmHex}   # ${config.txPower5gDbm} dBm (${qdbm} qdBm) - Chain 0
nvram set 1:maxp5ga1=${qdbmHex},${qdbmHex},${qdbmHex},${qdbmHex}   # ${config.txPower5gDbm} dBm (${qdbm} qdBm) - Chain 1
nvram set 1:tssifloor5g=0x3ff,0x3ff,0x3ff,0x3ff
nvram set 1:pdoffset40ma0=0x0000
nvram set 1:pdoffset80ma0=0x0000

# 4. Tham số FEM 2.4GHz đi kèm (${config.fem24g})
nvram set 0:extpagain2g=2
nvram set 0:maxp2ga0=0x58                                         # 22 dBm (88 qdBm)
nvram set 0:maxp2ga1=0x58

# 5. Bật nguồn phát tối đa trong WebUI & lưu NVRAM
nvram set wl0_txpower=100
nvram set wl1_txpower=100
nvram commit

# 6. Khởi động lại dịch vụ không dây và kiểm tra công suất thực phát
service restart_wireless
wl -i eth6 txpwr_target_max
wl -i eth6 curpower | head -n 30`;
}

export function generateBuildScript(config: FirmwareConfig): string {
  const target = sanitizeTargetName(config.customTargetName);
  const baseMakeTarget = config.branch === '24353' ? 'rt-ax56u' : 'rt-ax55';

  if (config.buildMethod === 'windows_wsl2') {
    return `#!/usr/bin/env bash
# Script biên dịch trên Windows 10/11 qua WSL2 (Ubuntu 22.04 LTS — KHÔNG chạy bằng root!)
# Mục tiêu: Tianyi TY6201_BCM (BCM6755 | ${config.ramMB}MB RAM | ${config.flashMB}MB NAND | SKY85755-11)
set -euo pipefail

if [ "\$(id -u)" -eq 0 ]; then
  echo "LỖI: Không chạy script bằng tài khoản root trong WSL2!" >&2
  exit 1
fi

# 1. Làm sạch PATH (loại bỏ đường dẫn C:\\Program Files từ Windows gây lỗi Makefile)
export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"

# 2. Luôn làm việc trên phân vùng ext4 gốc của WSL2 (TUYỆT ĐỐI không dùng /mnt/c/)
WORKDIR="\${HOME}/swrt-ty6201-build"
case "\${WORKDIR}" in
  /mnt/*)
    echo "LỖI: Không biên dịch trên phân vùng NTFS (/mnt/*) vì không phân biệt hoa/thường!" >&2
    exit 1
    ;;
esac

# 3. Tránh lỗi ký tự xuống dòng CRLF khi chỉnh sửa tệp từ Windows
git config --global core.autocrlf input

# 4. Bật hỗ trợ thư viện 32-bit (i386) và cài các gói phụ thuộc trên Ubuntu 22.04 WSL2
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

# 5. Tải mã nguồn asuswrt-bcm & bộ toolchain vào phân vùng ext4
mkdir -p "\${WORKDIR}" && cd "\${WORKDIR}"
[ -d asuswrt-bcm ] || git clone https://github.com/SWRT-dev/asuswrt-bcm.git
[ -d bcmhnd-toolchains ] || git clone https://github.com/SWRT-dev/bcmhnd-toolchains.git

# 6. Tạo symlink toolchain (đã sửa lỗi thiếu dấu '/' ở README gốc dòng 75)
cd "\${WORKDIR}/bcmhnd-toolchains"
sudo mkdir -p /opt/toolchains /projects/bca/tools/linux/bin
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
  sudo ln -sf "\$(pwd)/\${tc}" /opt/toolchains/
done

sudo ln -sf "\$(pwd)/hndtools-armeabi-2013.11" /projects/bca/tools/linux/
sudo ln -sf "\$(pwd)/fwtag.ini" /projects/bca/tools/linux/bin/
sudo ln -sf /projects/bca/ /projects/hnd/
sudo ln -sf /bin/bash /bin/sh

# 7. Chuyển nhánh ${config.branch} và biên dịch nền tảng BCM6755
cd "\${WORKDIR}/asuswrt-bcm"
git checkout ${config.branch}
cd release/src-rt-5.02axhnd.675x

# Biên dịch target cơ sở ${baseMakeTarget} (hoặc chạy 'make ${target}' sau khi thêm target.mak)
make ${baseMakeTarget}

# 8. Sao chép tệp firmware hoàn chỉnh ra ổ C: để nạp trực tiếp từ Windows
WIN_OUT="/mnt/c/TY6201_Firmware"
mkdir -p "\${WIN_OUT}"
cp -v image/*.w image/*.trx "\${WIN_OUT}/" 2>/dev/null || true
echo "Hoàn tất! Mở File Explorer tại C:\\TY6201_Firmware để lấy tệp firmware."`;
  }

  if (config.buildMethod === 'docker') {
    return `#!/usr/bin/env bash
# Script biên dịch tự động qua Docker (dựa trên .github/workflows/github-actions.yml)
# Mục tiêu: Tianyi TY6201_BCM (BCM6755 | ${config.ramMB}MB RAM | ${config.flashMB}MB NAND | SKY85755-11)
set -euo pipefail

WORKDIR="\${HOME}/swrt-ty6201-build"
mkdir -p "\${WORKDIR}"
cd "\${WORKDIR}"

# 1. Tải mã nguồn asuswrt-bcm và chuyển sang nhánh ${config.branch}
if [ ! -d "asuswrt-bcm" ]; then
  git clone https://github.com/SWRT-dev/asuswrt-bcm.git
fi
cd asuswrt-bcm
git fetch --all
git checkout ${config.branch}

# 2. Chạy container Docker chuẩn của SWRT (chứa đủ toolchain Broadcom HND)
docker run --rm -it \\
  --user docker \\
  -v "\${WORKDIR}/asuswrt-bcm:/project/asuswrt-bcm" \\
  paldier/swrt-docker-bcm:latest \\
  bash -c '
    set -e
    sudo /home/docker/envs/bcm.sh
    cd /project/asuswrt-bcm/release/src-rt-5.02axhnd.675x
    # Kiểm tra trước với cấu hình gốc ${baseMakeTarget} hoặc target tùy biến ${target}
    make ${baseMakeTarget}
  '

echo "Hoàn tất! Kiểm tra file firmware (.trx / .w) tại:"
ls -lh "\${WORKDIR}/asuswrt-bcm/release/src-rt-5.02axhnd.675x/image/"`;
  }

  return `#!/usr/bin/env bash
# Script thiết lập & biên dịch trên Ubuntu 22.04 LTS x64 (KHÔNG chạy bằng tài khoản root!)
# Mục tiêu: Tianyi TY6201_BCM (BCM6755 | ${config.ramMB}MB RAM | ${config.flashMB}MB NAND | SKY85755-11)
set -euo pipefail

if [ "\$(id -u)" -eq 0 ]; then
  echo "LỖI: Không sử dụng tài khoản root để git clone hoặc biên dịch asuswrt-bcm!" >&2
  exit 1
fi

# 1. Cài đặt các gói phụ thuộc trên Ubuntu 22.04 LTS
sudo apt-get update
sudo apt-get -y install build-essential asciidoc binutils bison bzip2 gawk gettext git \\
  libncurses5-dev libz-dev patch python3 unzip zlib1g-dev lib32gcc-s1 libc6-dev-i386 \\
  subversion flex uglifyjs gcc-multilib p7zip p7zip-full msmtp libssl-dev texinfo \\
  libglib2.0-dev xmlto qemu-utils upx libelf-dev autoconf automake libtool autopoint \\
  device-tree-compiler g++-multilib antlr3 gperf wget libncurses5 libelf1 lib32z1 \\
  lib32stdc++6 gtk-doc-tools intltool binutils-dev cmake lzma liblzma-dev uuid-dev \\
  liblzo2-dev xsltproc dos2unix docbook-xsl sharutils autogen shtool gengetopt \\
  libltdl-dev libtool-bin pkg-config libsysfs-dev

# 2. Tải mã nguồn asuswrt-bcm và bộ toolchain Broadcom HND
WORKDIR="\${HOME}/swrt-ty6201-build"
mkdir -p "\${WORKDIR}" && cd "\${WORKDIR}"
[ -d asuswrt-bcm ] || git clone https://github.com/SWRT-dev/asuswrt-bcm.git
[ -d bcmhnd-toolchains ] || git clone https://github.com/SWRT-dev/bcmhnd-toolchains.git

# 3. Tạo liên kết toolchain (đã sửa lỗi thiếu dấu '/' ở dòng 75 README gốc!)
cd "\${WORKDIR}/bcmhnd-toolchains"
sudo mkdir -p /opt/toolchains /projects/bca/tools/linux/bin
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
  sudo ln -sf "\$(pwd)/\${tc}" /opt/toolchains/
done

sudo ln -sf "\$(pwd)/hndtools-armeabi-2013.11" /projects/bca/tools/linux/
sudo ln -sf "\$(pwd)/fwtag.ini" /projects/bca/tools/linux/bin/
sudo ln -sf /projects/bca/ /projects/hnd/
sudo ln -sf /bin/bash /bin/sh

# 4. Chuyển nhánh ${config.branch} và biên dịch nền tảng 675x
cd "\${WORKDIR}/asuswrt-bcm"
git checkout ${config.branch}
cd release/src-rt-5.02axhnd.675x

# Biên dịch target cơ sở ${baseMakeTarget} (hoặc chạy 'make ${target}' sau khi thêm target.mak)
make ${baseMakeTarget}

echo "Biên dịch thành công! File firmware nằm tại:"
ls -lh "\${WORKDIR}/asuswrt-bcm/release/src-rt-5.02axhnd.675x/image/"`;
}

function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function filterTroubleshooting(
  items: TroubleshootingItem[],
  query: string,
  category: 'all' | TroubleshootingItem['category']
): TroubleshootingItem[] {
  const normalizedQuery = normalizeSearch(query.trim());

  return items.filter((item) => {
    if (category !== 'all' && item.category !== category) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = normalizeSearch(
      `${item.symptom} ${item.cause} ${item.solution} ${item.command ?? ''} ${item.categoryLabel}`
    );
    return haystack.includes(normalizedQuery);
  });
}
