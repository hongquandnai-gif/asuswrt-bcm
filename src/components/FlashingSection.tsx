import { AlertTriangle } from 'lucide-react';
import { CodeBlock } from './CodeBlock';

const COMPILE_VERIFY_CMD = `cd ~/swrt-ty6201-build/asuswrt-bcm
git checkout 24353
cd release/src-rt-5.02axhnd.675x

# Dọn bản build cũ (nếu biên dịch lại sau khi sửa target.mak)
make clean

# Biên dịch firmware và lưu nhật ký để dễ tra cứu lỗi
make rt-ax56u 2>&1 | tee build-ty6201.log

# Kiểm tra tệp ảnh đầu ra và kích thước (phải < 48MB cho SPI-NAND 128MB)
ls -lh image/
sha256sum image/*.w image/*.trx 2>/dev/null || true`;

const BACKUP_MTD_CMD = `# Thực hiện qua SSH trên firmware gốc/trung gian TRƯỚC KHI nạp bản build mới
cat /proc/mtd

# Sao lưu toàn bộ phân vùng bootloader (CFE) và hiệu chuẩn RF (NVRAM)
dd if=/dev/mtd0 of=/tmp/ty6201_mtd0_cfe.bin
dd if=/dev/mtd1 of=/tmp/ty6201_mtd1_nvram.bin

# Xuất toàn bộ biến NVRAM dạng văn bản để đối chiếu bảng pa5ga0/pa5ga1 của SKY85755
nvram show | sort > /tmp/ty6201_factory_nvram.txt

# Tải 3 file trên về máy tính qua SCP trước khi tiếp tục!`;

const POST_FLASH_VERIFY_CMD = `# 1. Kiểm tra kernel đã nhận đủ 512MB RAM
free -m

# 2. Kiểm tra dung lượng trống phân vùng JFFS2 trên SPI-NAND 128MB
df -h /jffs

# 3. Kiểm tra giao diện mạng 2.4GHz (eth5) và 5GHz SKY85755 (eth6)
wl -i eth6 status
wl -i eth6 txpwr_target_max
wl -i eth6 curpower | head -n 25

# 4. Kiểm tra nhiệt độ cảm biến RF (nên dưới 75°C khi tải nhẹ)
wl -i eth6 phy_tempsense`;

export function FlashingSection() {
  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
          Bước 4 · Biên dịch, sao lưu SPI-NAND &amp; quy trình nạp an toàn
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          Biên dịch, nạp firmware &amp; khôi phục CFE MiniWeb
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Quy trình an toàn từ lúc xuất file ảnh trong thư mục{' '}
          <code className="font-mono text-xs">release/src-rt-5.02axhnd.675x/image</code> cho tới
          lúc nạp lên bo mạch TY6201_BCM và kiểm tra chất lượng phát sóng của FEM SKY85755.
        </p>
      </div>

      {/* Step 4.1: Compile & Check Image Size */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
          01. Chạy biên dịch và kiểm tra dung lượng tệp ảnh đầu ra
        </h2>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Quá trình biên dịch lần đầu mất khoảng 25–45 phút tùy CPU. Sau khi hoàn tất, kiểm tra kỹ
          dung lượng file <code className="font-mono text-xs">.w</code> hoặc{' '}
          <code className="font-mono text-xs">.trx</code> trong thư mục{' '}
          <code className="font-mono text-xs">image/</code> — với SPI-NAND 128MB, tệp ảnh nên nằm
          trong khoảng 34–46MB để đảm bảo đủ không gian cho phân vùng kép và JFFS2. Nếu biên dịch
          trên Windows bằng WSL2, mở nhanh thư mục qua{' '}
          <code className="font-mono text-xs">\\wsl$\Ubuntu-22.04\home\&lt;user&gt;\swrt-ty6201-build</code>{' '}
          hoặc sao chép sang <code className="font-mono text-xs">C:\TY6201_Firmware\</code> để nạp
          trực tiếp từ trình duyệt Windows.
        </p>
        <CodeBlock title="compile-and-verify.sh" language="bash" code={COMPILE_VERIFY_CMD} />
      </section>

      {/* Step 4.2: Mandatory Backup */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
          02. Sao lưu bắt buộc CFE và dữ liệu hiệu chuẩn SKY85755
        </h2>
        <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50/70 p-4 text-sm dark:border-amber-800/80 dark:bg-amber-950/30">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400"
            aria-hidden="true"
          />
          <p className="leading-relaxed text-amber-950 dark:text-amber-200">
            Mỗi bo mạch Tianyi TY6201 có bảng hiệu chuẩn PA (<code className="font-mono text-xs">pa5ga0/pa5ga1</code>) riêng được đo tại nhà máy cho từng chip SKY85755. Mất bản dump gốc sẽ khiến dải 5GHz lệch công suất hoặc không thể cứu khi nạp sai bootloader.
          </p>
        </div>
        <CodeBlock title="backup-mtd-factory.sh" language="sh" code={BACKUP_MTD_CMD} />
      </section>

      {/* Step 4.3: 3 Flashing & Recovery Paths */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
          03. Ba phương án nạp firmware và cứu máy (Unbrick)
        </h2>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <article className="flex flex-col justify-between space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="space-y-2">
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                Phương án A · Khuyên dùng lần đầu
              </p>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Nạp qua CFE MiniWeb / Bản chuyển đổi SWRT
              </h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Sau khi đã chuyển đổi CFE hỗ trợ RAM 512MB và phân vùng Asuswrt: đặt IP tĩnh máy
                tính là <code className="font-mono text-xs">192.168.1.10</code>, giữ nút Reset khi
                cấp nguồn 10 giây, chờ phản hồi <code className="font-mono text-xs">ping 192.168.1.1</code>{' '}
                với <code className="font-mono text-xs">TTL=100</code> rồi truy cập trình duyệt tải
                lên file <code className="font-mono text-xs">.trx/.w</code>.
              </p>
            </div>
            <p className="border-t border-slate-200 pt-3 font-mono text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              Cổng mặc định: http://192.168.1.1 (CFE MiniWeb)
            </p>
          </article>

          <article className="flex flex-col justify-between space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="space-y-2">
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                Phương án B · Nâng cấp chip 512MB / Cứu Brick
              </p>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Mạch nạp SPI-NAND (CH341A / RT809H)
              </h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Áp dụng khi vừa hàn nâng cấp chip DDR3L 512MB hoặc nạp sai CFE gây treo máy. Tháo
                chip SPI-NAND 128MB (hoặc dùng kẹp chuẩn điện áp 3.3V), đọc lưu full dump 128MB,
                sau đó nạp ảnh CFE 512MB + phân vùng firmware rồi kiểm tra CRC trước khi hàn lại.
              </p>
            </div>
            <p className="border-t border-slate-200 pt-3 font-mono text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              Điện áp lập trình: 3.3V · Kiểm tra bad block NAND
            </p>
          </article>

          <article className="flex flex-col justify-between space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="space-y-2">
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                Phương án C · Gỡ lỗi khởi động
              </p>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Theo dõi trực tiếp qua cổng UART TTL 3.3V
              </h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Nối 3 dây <code className="font-mono text-xs">TX → RX</code>,{' '}
                <code className="font-mono text-xs">RX → TX</code> và{' '}
                <code className="font-mono text-xs">GND → GND</code> (tuyệt đối không nối chân VCC
                3.3V khi cắm nguồn router). Mở PuTTY/minicom tốc độ 115200 bps để xem thông số nhận
                RAM 512MB ngay từ giai đoạn CFE.
              </p>
            </div>
            <p className="border-t border-slate-200 pt-3 font-mono text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              Tham số Serial: 115200 · 8-N-1 · Flow control: None
            </p>
          </article>
        </div>
      </section>

      {/* Step 4.4: Post-Flash Verification */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
          04. Kiểm tra xác nhận sau khi khởi động thành công
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Sau khi vào WebUI và bật SSH, chạy các lệnh sau để xác nhận hệ thống nhận đủ 512MB RAM,
          phân vùng JFFS2 khỏe mạnh và tuyến 5GHz SKY85755 hoạt động trong ngưỡng nhiệt độ an toàn.
        </p>
        <CodeBlock title="post-flash-check.sh" language="sh" code={POST_FLASH_VERIFY_CMD} />
      </section>
    </div>
  );
}
