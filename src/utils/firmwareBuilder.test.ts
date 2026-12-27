import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_FIRMWARE_CONFIG,
  calculateMemoryBudget,
  dbmToQdbm,
  filterTroubleshooting,
  generateBuildScript,
  generateSky85755NvramConfig,
  generateTargetMakPatch,
  sanitizeTargetName,
  validateHardwareProfile,
  type TroubleshootingItem,
} from './firmwareBuilder';

test('sanitizeTargetName normalizes invalid characters and falls back safely', () => {
  assert.equal(sanitizeTargetName('TY6201 BCM!! 512M'), 'ty6201_bcm_512m');
  assert.equal(sanitizeTargetName('   ---  '), 'ty6201_bcm');
  assert.equal(sanitizeTargetName('rt-ax56u_ty'), 'rt-ax56u_ty');
});

test('dbmToQdbm converts dBm to Broadcom quarter-dBm and clamps bounds', () => {
  assert.equal(dbmToQdbm(23), 92);
  assert.equal(dbmToQdbm(24), 96);
  assert.equal(dbmToQdbm(5), 40);
  assert.equal(dbmToQdbm(35), 112);
});

test('validateHardwareProfile flags SKY85755 high TX power and 256MB RAM OOM risk', () => {
  const highTxIssues = validateHardwareProfile({
    ...DEFAULT_FIRMWARE_CONFIG,
    txPower5gDbm: 26,
  });
  assert.ok(highTxIssues.some((issue) => issue.id === 'sky85755-evm-ceiling'));

  const lowRamIssues = validateHardwareProfile({
    ...DEFAULT_FIRMWARE_CONFIG,
    ramMB: 256,
    enableAiMesh: true,
  });
  assert.ok(lowRamIssues.some((issue) => issue.id === 'ram-256-oom'));

  const branchIssues = validateHardwareProfile({
    ...DEFAULT_FIRMWARE_CONFIG,
    branch: '386',
    enableAiMesh: true,
  });
  assert.ok(branchIssues.some((issue) => issue.id === 'branch-386-aimesh'));
});

test('calculateMemoryBudget returns exact partition totals matching flash size', () => {
  const budget128 = calculateMemoryBudget({ ...DEFAULT_FIRMWARE_CONFIG, flashMB: 128, ramMB: 512 });
  const sum128 = budget128.partitions.reduce((acc, p) => acc + p.sizeMB, 0);
  assert.equal(sum128, 128);
  assert.equal(budget128.ramTotalMB, 512);
  assert.ok(budget128.ramFreeHeadroomMB > 200);

  const budget256 = calculateMemoryBudget({ ...DEFAULT_FIRMWARE_CONFIG, flashMB: 256, ramMB: 512 });
  const sum256 = budget256.partitions.reduce((acc, p) => acc + p.sizeMB, 0);
  assert.equal(sum256, 256);
});

test('generateBuildScript outputs Docker workflow and Ubuntu script with fixed symlink', () => {
  const ubuntuScript = generateBuildScript({ ...DEFAULT_FIRMWARE_CONFIG, buildMethod: 'ubuntu' });
  assert.match(ubuntuScript, /crosstools-arm-gcc-5\.5-linux-4\.1-glibc-2\.26-binutils-2\.28\.1/);
  assert.match(ubuntuScript, /git checkout 24353/);
  assert.match(ubuntuScript, /make rt-ax56u/);

  const dockerScript = generateBuildScript({
    ...DEFAULT_FIRMWARE_CONFIG,
    buildMethod: 'docker',
    branch: '386',
  });
  assert.match(dockerScript, /paldier\/swrt-docker-bcm:latest/);
  assert.match(dockerScript, /git checkout 386/);
  assert.match(dockerScript, /make rt-ax55/);

  const wsl2Script = generateBuildScript({
    ...DEFAULT_FIRMWARE_CONFIG,
    buildMethod: 'windows_wsl2',
    branch: '24353',
  });
  assert.match(wsl2Script, /export PATH="\/usr\/local\/sbin:\/usr\/local\/bin/);
  assert.match(wsl2Script, /git config --global core\.autocrlf input/);
  assert.match(wsl2Script, /\/mnt\/c\/TY6201_Firmware/);
  assert.match(wsl2Script, /crosstools-arm-gcc-5\.5-linux-4\.1-glibc-2\.26-binutils-2\.28\.1/);
  assert.match(wsl2Script, /make rt-ax56u/);
});

test('generateSky85755NvramConfig includes exact region, hex qdBm, and SKY85755 keys', () => {
  const nvram = generateSky85755NvramConfig({
    ...DEFAULT_FIRMWARE_CONFIG,
    region: 'US',
    txPower5gDbm: 23,
  });
  assert.match(nvram, /nvram set 1:ccode=US/);
  assert.match(nvram, /nvram set 1:maxp5ga0=0x5c,0x5c,0x5c,0x5c/);
  assert.match(nvram, /nvram set 1:extpagain5g=2/);
  assert.match(nvram, /SKY85755-11/);
});

test('generateTargetMakPatch reflects selected hardware flags and sanitized target', () => {
  const patch = generateTargetMakPatch({
    ...DEFAULT_FIRMWARE_CONFIG,
    customTargetName: 'TY6201 Mod',
    ramMB: 512,
    flashMB: 128,
  });
  assert.match(patch, /export TY6201_MOD := \$\(RT-AX56U_BASE\)/);
  assert.match(patch, /RAM_512M=y/);
  assert.match(patch, /NAND_128M=y/);
  assert.match(patch, /FEM_5G_SKY85755=y/);
});

test('filterTroubleshooting matches Vietnamese text without diacritics and category filters', () => {
  const sample: TroubleshootingItem[] = [
    {
      id: 'ram-256',
      category: 'ram',
      categoryLabel: 'RAM 512MB & CFE',
      symptom: 'Chỉ nhận 256MB sau khi hàn chip 512MB',
      cause: 'CFE chưa cập nhật MCB',
      solution: 'Nạp lại CFE hỗ trợ 512MB hoặc chạy toolbox ram 512',
    },
    {
      id: 'wifi-5g',
      category: 'wifi',
      categoryLabel: 'Wi-Fi & FEM',
      symptom: 'Sóng 5GHz yếu trên SKY85755',
      cause: 'Sai bảng pa5ga0',
      solution: 'Khôi phục NVRAM gốc',
    },
  ];

  assert.equal(filterTroubleshooting(sample, 'han chip 512mb', 'all').length, 1);
  assert.equal(filterTroubleshooting(sample, '', 'wifi').length, 1);
  assert.equal(filterTroubleshooting(sample, 'sky85755', 'ram').length, 0);
});
