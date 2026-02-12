#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const os = require("os");

// コマンドライン引数の取得
const args = process.argv.slice(2);

if (args.length < 1) {
  console.error("使い方: node concat-mp3.js <入力フォルダ> [出力ファイル名]");
  console.error("例: node concat-mp3.js ./music output.mp3");
  process.exit(1);
}

const inputDir = path.resolve(args[0]);
const outputFile = path.resolve(args[1] || "output.mp3");

// 入力フォルダの存在確認
if (!fs.existsSync(inputDir) || !fs.statSync(inputDir).isDirectory()) {
  console.error(`エラー: フォルダが見つかりません: ${inputDir}`);
  process.exit(1);
}

// MP3ファイルを取得してファイル名の昇順でソート
const mp3Files = fs
  .readdirSync(inputDir)
  .filter((file) => path.extname(file).toLowerCase() === ".mp3")
  .sort((a, b) => a.localeCompare(b, "ja"));

if (mp3Files.length === 0) {
  console.error(`エラー: MP3ファイルが見つかりません: ${inputDir}`);
  process.exit(1);
}

console.log(`${mp3Files.length} 個のMP3ファイルを結合します:`);
mp3Files.forEach((file, i) => {
  console.log(`  ${i + 1}. ${file}`);
});

// ffmpeg用の一時リストファイルを作成
const listFile = path.join(os.tmpdir(), `concat-list-${Date.now()}.txt`);
const listContent = mp3Files
  .map((file) => `file '${path.join(inputDir, file).replace(/'/g, "'\\''")}'`)
  .join("\n");
fs.writeFileSync(listFile, listContent);

try {
  // ffmpegで結合
  const cmd = `ffmpeg -y -f concat -safe 0 -i "${listFile}" -c copy "${outputFile}"`;
  console.log(`\n結合中...`);
  execSync(cmd, { stdio: "pipe" });
  console.log(`完了: ${outputFile}`);
} catch (err) {
  console.error("エラー: ffmpegによる結合に失敗しました");
  console.error(err.stderr?.toString() || err.message);
  process.exit(1);
} finally {
  // 一時ファイルの削除
  fs.unlinkSync(listFile);
}
