export const DEFAULT_SHARE_NAME = '分享文件'

/**
 * Gopeed uses `res.name` as the download root directory and appends every
 * `file.path` below it. Quark/UC share titles normally equal the name of the
 * only top-level entry, so decide which entry (if any) already is that root.
 *
 * @param {string | undefined} title 分享标题
 * @param {{ file_name: string, file_type: number }[]} rootEntries 分享根目录下的条目
 * @param {boolean} isComplete rootEntries 是否包含完整的根目录列表
 * @returns {{ name: string, stripTopDir: boolean }}
 */
export const getShareLayout = (title, rootEntries = [], isComplete = true) => {
  const resourceName = title || DEFAULT_SHARE_NAME
  const entries = rootEntries || []

  if (isComplete && entries.length === 1) {
    const [entry] = entries
    // A share containing only one file should download that file directly,
    // rather than putting it in a directory with the same name.
    if (entry.file_type == 1) {
      return { name: '', stripTopDir: false }
    }
    // The share title is the name of the only top-level directory. Let that
    // directory be Gopeed's resource root and keep only paths below it.
    if (entry.file_type == 0 && entry.file_name === resourceName) {
      return { name: resourceName, stripTopDir: true }
    }
  }

  return { name: resourceName, stripTopDir: false }
}

/**
 * Convert a walker path such as `/根目录/子目录/文件.txt` to the directory part
 * relative to the resource root.
 *
 * @param {string} filePath
 * @param {boolean} stripTopDir 顶层目录是否已经是 res.name 对应的根目录
 * @returns {string}
 */
export const getFileDir = (filePath, stripTopDir = false) => {
  const segments = String(filePath ?? '').split('/')
  // 第一个元素是根路径前的空字符串，最后一个元素是文件名。
  // stripTopDir 时再跳过已经作为 Gopeed 根目录的第一个真实目录。
  return segments.slice(stripTopDir ? 2 : 1, -1).join('/')
}
