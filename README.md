# mp3_concat

複数のMP3ファイルをファイル名の昇順で結合し、1つのMP3ファイルとして出力するコマンドラインツールです。

## 技術スタック

| 項目 | 技術 | バージョン |
|------|------|-----------|
| ランタイム | Node.js | v24.x |
| 言語 | JavaScript (CommonJS) | ES2020+ |
| 音声処理 | ffmpeg (concat demuxer) | 8.x |

- **外部パッケージ不要** - Node.js標準モジュール(`fs`, `path`, `child_process`, `os`)のみ使用
- ffmpegの `concat` demuxerによるストリームコピー(`-c copy`)で再エンコードなしの高速結合

## 前提条件

- **Node.js** (v14以上)
- **ffmpeg** がインストールされていること

### ffmpegのインストール

```bash
# macOS (Homebrew)
brew install ffmpeg

# Ubuntu / Debian
sudo apt install ffmpeg

# Windows (Chocolatey)
choco install ffmpeg
```

## 使い方

```bash
node concat-mp3.js <入力フォルダ> [出力ファイル名]
```

| 引数 | 必須 | 説明 |
|------|------|------|
| `入力フォルダ` | はい | MP3ファイルが格納されたフォルダのパス |
| `出力ファイル名` | いいえ | 出力ファイルのパス（デフォルト: `output.mp3`） |

### 実行例

```bash
# 基本的な使い方
node concat-mp3.js ./music

# 出力ファイル名を指定
node concat-mp3.js ./music result.mp3

# 絶対パスでの指定
node concat-mp3.js /Users/user/Music/album /Users/user/Desktop/combined.mp3
```

### 実行結果の例

```
3 個のMP3ファイルを結合します:
  1. 01_intro.mp3
  2. 02_main.mp3
  3. 03_outro.mp3

結合中...
完了: /Users/user/output.mp3
```

## 処理の流れ

1. 指定フォルダ内の `.mp3` ファイルを検索
2. ファイル名の昇順でソート（例: `01_` → `02_` → `03_`）
3. ffmpegの concat demuxer用の一時リストファイルを作成
4. ffmpegでMP3ファイルを結合（再エンコードなし）
5. 一時ファイルを削除し、結合済みファイルを出力

## 注意事項

- フォルダ内の `.mp3` 拡張子のファイルのみが対象です（大文字小文字は区別しません）
- ファイル名でソートされるため、結合順序を制御したい場合はファイル名に連番プレフィックスを付けてください（例: `01_`, `02_`）
- 同じ出力パスに既存ファイルがある場合は上書きされます
