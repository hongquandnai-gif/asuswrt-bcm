import type { TroubleshootingItem } from '../utils/firmwareBuilder';

export interface HardwareSpecRow {
  component: string;
  ty6201Bcm: string;
  rtAx56uRef: string;
  portingNote: string;
}

export interface ChecklistStep {
  id: string;
  phase: 'Môi trường' | 'Mã nguồn' | 'Phần cứng & Nạp';
  title: string;
  detail: string;
  critical?: boolean;
}

export interface SourceFileGuide {
  path: string;
  role: string;
  changeSummary: string;
  snippet: string;
}

export const HARDWARE_COMPARISON_ROWS: HardwareSpecRow[] = [
  {
    component: 'Vi xử lý (SoC)',
    ty6201Bcm: 'Broadcom BCM6755 (4 nhân ARM Cortex-A7 @ 1.5 GHz)',
    rtAx56uRef: 'Broadcom BCM6755 (4 nhân ARM Cortex-A7 @ 1.5 GHz)',
    portingNote: 'Tương thích 100% tập lệnh ARMv7 & SDK src-rt-5.02axhnd.675x',
  },
  {
    component: 'Bộ nhớ RAM',
    ty6201Bcm: '512MB DDR3L (bản nâng cấp phần cứng từ 256MB gốc)',
    rtAx56uRef: '512MB DDR3L',
    portingNote: 'Khớp dung lượng RT-AX56U; cần CFE/MCB nhận đủ 512MB để chạy AiMesh',
  },
  {
    component: 'Bộ nhớ Flash',
    ty6201Bcm: '128MB SPI-NAND (1 WAN + 3 LAN)',
    rtAx56uRef: '256MB SPI-NAND (1 WAN + 4 LAN)',
    portingNote: 'Phân vùng rootfs/jffs2 nhỏ hơn một nửa; cần cắt gọn gói mở rộng',
  },
  {
    component: 'Switch mạng LAN',
    ty6201Bcm: 'Broadcom BCM53134 / Switch tích hợp (4 cổng Gigabit)',
    rtAx56uRef: 'BCM6755 nội bộ + PHY mở rộng (5 cổng Gigabit)',
    portingNote: 'Ánh xạ lại portmap WAN/LAN trong boardparms và nvram lan_ifnames',
  },
  {
    component: 'FEM 5GHz (802.11ax)',
    ty6201Bcm: 'Skyworks SKY85755-11 (2 chip độc lập cho 2x2 MIMO)',
    rtAx56uRef: 'Skyworks SKY85755-11 / Qorvo FEM tương đương',
    portingNote: 'Giữ nguyên tham số pa5ga0/pa5ga1 & extpagain5g=2 từ dump gốc',
  },
  {
    component: 'FEM 2.4GHz (802.11ax)',
    ty6201Bcm: 'SKY85331-11 hoặc RTC7646 (tùy lô sản xuất)',
    rtAx56uRef: 'SKY85331-11 (2x2 MIMO)',
    portingNote: 'Kiểm tra ký hiệu IC thực tế trên bo mạch trước khi ghi đè SROM 2.4G',
  },
  {
    component: 'USB & Đèn LED',
    ty6201Bcm: 'Không có cổng USB gốc; LED trạng thái đơn/kép',
    rtAx56uRef: '1x USB 3.0 + 1x USB 2.0; cụm LED riêng từng cổng',
    portingNote: 'Tắt driver USB không cần thiết để tiết kiệm RAM/Flash; ánh xạ lại GPIO LED',
  },
];

export const SKY85755_SPECS = [
  { label: 'Dải tần hoạt động', value: '5.15 – 5.85 GHz (802.11a/n/ac/ax)' },
  { label: 'Cấu trúc tích hợp', value: 'PA tuyến tính cao + LNA có Bypass + công tắc SPDT' },
  { label: 'Độ lợi phát (TX Gain)', value: '32 dB danh định @ 5V VCC' },
  { label: 'Công suất tuyến tính 11ax', value: '+20 dBm @ -43 dB DEVM (1024-QAM MCS11)' },
  { label: 'Công suất tuyến tính 11ac', value: '+22.5 dBm @ -35 dB DEVM (256-QAM MCS9)' },
  { label: 'Độ lợi thu (RX LNA Gain)', value: '15 dB · Hệ số nhiễu (NF) chỉ 2.0 dB' },
  { label: 'Điện áp nguồn PA', value: '5.0V (yêu cầu tụ lọc decoupling sát chân VCC)' },
  { label: 'Kiểu đóng gói', value: 'QFN 16 chân · 3.0 × 3.0 mm (chân điều khiển C0/C1/C2)' },
];

export const BUILD_CHECKLIST: ChecklistStep[] = [
  {
    id: 'verify-bcm-variant',
    phase: 'Phần cứng & Nạp',
    title: 'Xác minh đúng bản TY6201_BCM (không phải Realtek TY6201_RTK)',
    detail: 'Kiểm tra tem đáy máy hoặc mở vỏ xác nhận chip Broadcom BCM6755 và vỏ đen/nhãn BCM. Nạp nhầm firmware BCM sang bản RTK sẽ làm hỏng thiết bị.',
    critical: true,
  },
  {
    id: 'verify-512m-ram',
    phase: 'Phần cứng & Nạp',
    title: 'Kiểm tra chip RAM 512MB DDR3L và CFE nhận đủ dung lượng',
    detail: 'Sau khi hàn thay chip RAM 512MB, kiểm tra qua UART TTL hoặc SSH bằng lệnh free -m để chắc chắn kernel nhận đủ ~480–512MB RAM khả dụng.',
    critical: true,
  },
  {
    id: 'backup-factory-mtd',
    phase: 'Phần cứng & Nạp',
    title: 'Sao lưu toàn bộ SPI-NAND 128MB (đặc biệt mtd0 CFE và mtd1 NVRAM)',
    detail: 'Dùng mạch nạp CH341A/RT809H hoặc dd qua SSH sao lưu bản dump gốc. File này chứa địa chỉ MAC và hệ số hiệu chuẩn RF cho SKY85755.',
    critical: true,
  },
  {
    id: 'non-root-ubuntu',
    phase: 'Môi trường',
    title: 'Chuẩn bị Ubuntu 22.04 LTS x64 với tài khoản thường (không dùng root)',
    detail: 'Repo SWRT-dev/asuswrt-bcm cấm chạy git hoặc make bằng root vì ảnh hưởng quyền sở hữu file trong rootfs và công cụ fakeroot.',
  },
  {
    id: 'install-toolchains',
    phase: 'Môi trường',
    title: 'Tạo symlink bcmhnd-toolchains và sửa lỗi thiếu dấu / ở README dòng 75',
    detail: 'Tạo đầy đủ symlink trong /opt/toolchains và /projects/bca/tools/linux, đồng thời đặt /bin/sh trỏ về /bin/bash.',
  },
  {
    id: 'checkout-24353',
    phase: 'Mã nguồn',
    title: 'Checkout nhánh 24353 trong asuswrt-bcm và chọn SDK src-rt-5.02axhnd.675x',
    detail: 'Nhánh 24353 cung cấp cơ sở RT-AX56U (BCM6755 + 512MB RAM) tương thích cao nhất với cấu hình TY6201 đã nâng cấp 512MB.',
  },
  {
    id: 'patch-gpio-nand',
    phase: 'Mã nguồn',
    title: 'Cập nhật target.mak, bảng phân vùng 128MB NAND và ánh xạ GPIO LED/Reset',
    detail: 'Điều chỉnh kích thước ảnh rootfs dưới 48MB, ánh xạ đúng 4 cổng Gigabit (1 WAN + 3 LAN) và giữ nguyên phần điều khiển FEM SKY85755.',
  },
  {
    id: 'verify-rf-postflash',
    phase: 'Phần cứng & Nạp',
    title: 'Kiểm tra công suất phát 5GHz và độ ổn định nhiệt sau khi nạp',
    detail: 'Chạy wl -i eth6 curpower và đo tốc độ iPerf3 ở kênh 36/149 (80MHz) để đảm bảo SKY85755 hoạt động ổn định, không tụt MCS.',
  },
];

export const SOURCE_FILES_GUIDE: SourceFileGuide[] = [
  {
    path: 'release/src-rt-5.02axhnd.675x/target.mak',
    role: 'Định nghĩa cờ biên dịch theo từng model',
    changeSummary: 'Kế thừa toàn bộ cấu trúc BCM6755 của RT-AX56U, tắt các module USB không tồn tại trên TY6201 và gắn cờ NAND_128M / FEM_SKY85755.',
    snippet: `# Tối ưu dung lượng cho SPI-NAND 128MB trên nền RT-AX56U
TY6201_BCM_EXTRA := \\
  USB="" \\
  USBEXTRAS="" \\
  SAMBA3="" \\
  MEDIASRV="" \\
  MODEM="" \\
  AMAS=y \\
  JFFS2=y \\
  BCM6755=y`,
  },
  {
    path: 'release/src-rt-5.02axhnd.675x/shared/model.h & router/shared/model.c',
    role: 'Khai báo định danh model và ánh xạ GPIO',
    changeSummary: 'Đăng ký MODEL_TY6201_BCM (hoặc dùng tương thích RT-AX56U) và khai báo đúng chân GPIO nút Reset, nút WPS và đèn LED trạng thái.',
    snippet: `/* router/shared/model.c — ánh xạ tên model & kiểm tra phần cứng */
case MODEL_RTAX56U:
    /* Trên TY6201_BCM: giữ nguyên nhân BCM6755, điều chỉnh bảng LED GPIO */
    nvram_set("model_variant", "TY6201_BCM_512M");
    break;`,
  },
  {
    path: 'release/src-rt-5.02axhnd.675x/bcmdrivers/opensource/boardparms/bcm963xx/boardparms_6755.c',
    role: 'Tham số bo mạch Broadcom (Board Parameters)',
    changeSummary: 'Quy định ánh xạ chân RGMII/Switch Gigabit (1 WAN + 3 LAN), chân điều khiển nút nhấn và điện áp/cấu hình FEM.',
    snippet: `/* Kiểm tra ánh xạ cổng Switch BCM6755 cho TY6201 (4 cổng vật lý) */
/* Port 0: WAN (1000Mbps) | Port 1, 2, 3: LAN1..LAN3 */
/* Đảm bảo bp_ulLedGpio khớp thực tế để tránh kẹt đèn đỏ khi boot */`,
  },
  {
    path: 'release/src-rt-5.02axhnd.675x/kernel/linux-4.1/arch/arm/boot/dts/6755.dtsi',
    role: 'Device Tree cho nhân Linux 4.1 (BCM6755)',
    changeSummary: 'Đảm bảo nút memory hỗ trợ đầy đủ 512MB RAM do CFE truyền vào qua ATAGS/FDT và phân vùng SPI-NAND khớp chip 128MB.',
    snippet: `memory {
    device_type = "memory";
    /* CFE sẽ cập nhật kích thước thực tế theo MCB (0x20000000 = 512MB) */
    reg = <0x00000000 0x20000000>;
};`,
  },
];

export const REPO_SDK_MATRIX = [
  {
    sdkDir: 'release/src-rt-5.02axhnd.675x',
    branch: '24353',
    referenceModel: 'rt-ax56u',
    soc: 'BCM6755 (4 nhân 1.5GHz)',
    fitForTy6201: 'Khuyến nghị chính (RAM 512MB + AiMesh + SKY85755)',
  },
  {
    sdkDir: 'release/src-rt-5.02axhnd.675x',
    branch: '386',
    referenceModel: 'rt-ax55',
    soc: 'BCM6755 (4 nhân 1.5GHz)',
    fitForTy6201: 'Dự phòng nhẹ (phù hợp khi chưa nâng cấp 512MB hoặc cần ảnh nhỏ)',
  },
  {
    sdkDir: 'release/src-rt-5.02axhnd.675x',
    branch: 'main',
    referenceModel: 'rt-ax58u / tuf-ax3000',
    soc: 'BCM6750 (3 nhân) + BCM43684',
    fitForTy6201: 'Không dùng trực tiếp (khác cấu trúc radio 5GHz rời 43684)',
  },
  {
    sdkDir: 'release/src-rt-5.02L.07p2axhnd',
    branch: 'main',
    referenceModel: 'rt-ax68u / rt-ax86u',
    soc: 'BCM4906 / BCM4908',
    fitForTy6201: 'Không tương thích (khác họ SoC ARM64)',
  },
];

export const TROUBLESHOOTING_ITEMS: TroubleshootingItem[] = [
  {
    id: 'readme-symlink-typo',
    category: 'build',
    categoryLabel: 'Biên dịch & Toolchain',
    symptom: 'Lỗi biên dịch báo không tìm thấy arm-buildroot-linux-gnueabi-gcc dù đã chạy đúng README',
    cause: 'Dòng 75 của README.md gốc trong asuswrt-bcm bị thiếu dấu gạch chéo "/": sudo ln -sf $(pwd)crosstools-arm-gcc-5.5-...',
    solution: 'Xóa symlink hỏng trong /opt/toolchains/ và tạo lại với dấu "/" đầy đủ trước tên thư mục crosstools.',
    command: 'sudo rm -f /opt/toolchains/*crosstools-arm-gcc-5.5* && sudo ln -sf "$(pwd)/crosstools-arm-gcc-5.5-linux-4.1-glibc-2.26-binutils-2.28.1" /opt/toolchains/',
  },
  {
    id: 'root-user-build-fail',
    category: 'build',
    categoryLabel: 'Biên dịch & Toolchain',
    symptom: 'Quá trình make dừng giữa chừng với lỗi fakeroot, tar hoặc permission denied',
    cause: 'Chạy git clone hoặc make bằng tài khoản root (trái với quy định của SWRT-dev/asuswrt-bcm) hoặc /bin/sh đang trỏ về dash thay vì bash.',
    solution: 'Chuyển sang tài khoản user thường, cấp lại quyền sở hữu thư mục mã nguồn và liên kết /bin/sh -> /bin/bash.',
    command: 'sudo chown -R "$USER:$USER" ~/swrt-ty6201-build && sudo ln -sf /bin/bash /bin/sh',
  },
  {
    id: 'wsl2-ntfs-case-collision',
    category: 'build',
    categoryLabel: 'Biên dịch & Toolchain',
    symptom: 'Build trên Windows WSL2 báo lỗi trùng tệp header (xt_CONNMARK.h / Makefile) hoặc tốc độ biên dịch cực chậm',
    cause: 'Clone mã nguồn asuswrt-bcm vào ổ đĩa Windows (/mnt/c/ hoặc /mnt/d/) dùng hệ thống tệp NTFS không phân biệt hoa/thường và phải đi qua cầu nối 9P.',
    solution: 'Luôn clone và biên dịch hoàn toàn trong phân vùng ext4 gốc của WSL2 (thư mục ~/swrt-ty6201-build), chỉ sao chép tệp firmware đầu ra sang /mnt/c/TY6201_Firmware sau khi hoàn tất.',
    command: 'mkdir -p ~/swrt-ty6201-build && cd ~/swrt-ty6201-build && df -T .',
  },
  {
    id: 'wsl2-windows-path-crlf',
    category: 'build',
    categoryLabel: 'Biên dịch & Toolchain',
    symptom: 'Makefile dừng lỗi do đường dẫn có khoảng trắng ("Program Files") hoặc script báo "\\r: command not found" trên Windows',
    cause: 'WSL2 mặc định kế thừa biến PATH của Windows (chứa C:\\Program Files) gây vỡ chuỗi lệnh Makefile, hoặc tệp sửa bằng trình soạn thảo Windows bị lưu định dạng xuống dòng CRLF.',
    solution: 'Tắt appendWindowsPath trong /etc/wsl.conf (hoặc xuất lại PATH thuần Linux trước khi make), cấu hình git core.autocrlf input và chạy dos2unix với các tệp đã chỉnh sửa từ Windows.',
    command: 'export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin" && git config --global core.autocrlf input',
  },
  {
    id: 'ram-still-256mb',
    category: 'ram',
    categoryLabel: 'RAM 512MB & CFE',
    symptom: 'Đã thay chip DDR3L 512MB nhưng hệ thống vẫn chỉ hiển thị 256MB RAM trong WebUI và free -m',
    cause: 'Bootloader CFE gốc của Tianyi TY6201 đang khóa tham số Memory Control Block (MCB) ở mức 256MB, nên nhân Linux không được cấp phát nửa dung lượng còn lại.',
    solution: 'Cập nhật CFE đã mở khóa cấu hình DDR3L 512MB cho BCM6755 (hoặc dùng công cụ cấu hình MCB/toolbox ram 512 trên bản SWRT tương thích) rồi kiểm tra lại log khởi động qua UART TTL 115200bps.',
    command: 'cat /proc/meminfo | grep -E "MemTotal|MemFree" && dmesg | grep -i memory',
  },
  {
    id: 'sky85755-weak-5g',
    category: 'wifi',
    categoryLabel: 'Wi-Fi & FEM',
    symptom: 'Sóng 5GHz rất yếu (-75 dBm ngay cạnh router) hoặc tốc độ liên kết bị kẹt ở mức thấp',
    cause: 'Thiếu hoặc sai tham số hiệu chuẩn FEM Skyworks SKY85755-11 (extpagain5g, femctrl hoặc mất hệ số pa5ga0/pa5ga1 sau khi xóa sạch NVRAM).',
    solution: 'Khôi phục bảng pa5ga0/pa5ga1 từ file backup mtd1 gốc của chính chiếc TY6201 đó, đặt 1:extpagain5g=2 và 1:femctrl=2, giữ maxp5ga0/1 trong ngưỡng 0x54–0x5c (21–23 dBm).',
    command: 'nvram show | grep -E "^1:(pa5g|maxp5g|extpagain|femctrl|ccode)"',
  },
  {
    id: 'sky85755-overheat-evm',
    category: 'wifi',
    categoryLabel: 'Wi-Fi & FEM',
    symptom: 'Sóng 5GHz báo đầy vạch nhưng tốc độ thực tế chậm, ping nhảy cao khi truyền tải lớn',
    cause: 'Ép maxp5ga0/maxp5ga1 vượt ngưỡng tuyến tính 24 dBm của SKY85755-11 khiến tín hiệu 1024-QAM (MCS11) bị méo (DEVM xấu) và bộ khuếch đại quá nhiệt.',
    solution: 'Hạ maxp5ga0/1 về 0x58 (22 dBm) hoặc 0x5c (23 dBm), kiểm tra tản nhiệt tiếp xúc giữa nắp chống nhiễu RF và vỏ nhôm, sau đó đo lại bằng wl curpower.',
    command: 'wl -i eth6 curpower | grep -E "Target|Max|MCS" && wl -i eth6 phy_tempsense',
  },
  {
    id: 'nand-128mb-overflow',
    category: 'flash',
    categoryLabel: 'Flash 128MB & Nạp',
    symptom: 'Ảnh firmware biên dịch xong quá lớn (> 50MB) hoặc báo lỗi không đủ dung lượng khi nạp lên TY6201',
    cause: 'Cấu hình gốc RT-AX56U mặc định cho Flash 256MB nên bật sẵn nhiều dịch vụ USB, Samba, Media Server và các gói không cần thiết cho TY6201.',
    solution: 'Tắt USB, SAMBA3, MEDIASRV, MODEM trong target.mak để đưa kích thước file ảnh về dưới 46MB, đồng thời kiểm tra lại bảng phân vùng /proc/mtd.',
    command: 'cat /proc/mtd && df -h /jffs',
  },
  {
    id: 'brick-wrong-flash',
    category: 'flash',
    categoryLabel: 'Flash 128MB & Nạp',
    symptom: 'Router treo đèn nguồn, không vào được WebUI sau khi nạp trực tiếp từ giao diện nhà mạng',
    cause: 'Nạp thẳng file firmware ASUS gốc qua WebUI nhà mạng Thiên Dực (sai định dạng header / phân vùng CFE) hoặc nạp nhầm sang phiên bản TY6201_RTK.',
    solution: 'Kết nối dây USB-TTL (3.3V, 115200-8-N-1) để kiểm tra log CFE. Nếu CFE còn sống, giữ nút Reset khi cấp nguồn và truy cập MiniWeb CFE tại 192.168.1.1 để nạp lại; nếu hỏng CFE, dùng mạch nạp SPI-NAND (CH341A/RT809H) nạp lại bản dump gốc.',
    command: 'ping -t 192.168.1.1   # TTL=100 xác nhận router đang ở chế độ CFE Recovery',
  },
];
