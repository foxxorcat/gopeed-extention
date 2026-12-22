import { posix as PathUtil } from 'path'

export const DEFAULT_SHARE_NAME = '分享文件'

const getEntryName = (entry) => entry.server_filename || PathUtil.basename(entry.path || '')

/**
 * Gopeed uses `res.name` as the download root directory and appends every
 * `file.path` below it. Baidu returns both the share title and file paths with
 * the shared top-level entry included, so when that only entry already is the
 * resource root it must not be repeated as a child directory.
 *
 * @param {string | undefined} baseName 分享标题的最后一段
 * @param {string} rootPath 分享标题的父目录
 * @param {{ server_filename?: string, path?: string, isdir?: number | string }[]} rootEntries 分享根目录下的条目
 * @param {boolean} hasMore 根目录列表是否还有后续页
 * @returns {{ name: string, fileRootPath: string }}
 */
export const getShareLayout = (baseName, rootPath, rootEntries = [], hasMore = false) => {
  const entries = Array.isArray(rootEntries) ? rootEntries : []
  const resourceName = baseName || DEFAULT_SHARE_NAME

  if (!hasMore && entries.length === 1) {
    const [entry] = entries
    // A single shared file should keep its own name and be downloaded directly
    // instead of creating a directory named after the file.
    if (entry.isdir != 1) {
      return { name: '', fileRootPath: rootPath }
    }
    // The normalized title points at the only top-level directory. That
    // directory is already represented by res.name, so paths are relative to it.
    if (getEntryName(entry) === resourceName && entry.path) {
      return { name: resourceName, fileRootPath: entry.path }
    }
  }

  // Several entries share one synthetic root folder. Avoid giving it exactly
  // the same name as one of its children, which would still look duplicated.
  if (entries.length > 1 && entries.some((entry) => getEntryName(entry) === resourceName)) {
    return { name: `${resourceName}等`, fileRootPath: rootPath }
  }

  return { name: resourceName, fileRootPath: rootPath }
}

/**
 * Return the directory part of a raw file path relative to its resource root.
 *
 * @param {string} filePath 原始文件绝对路径
 * @param {string} fileRootPath 作为资源根目录的原始路径
 * @returns {string}
 */
export const getFileDir = (filePath, fileRootPath) => {
  const fullPath = PathUtil.join('/', PathUtil.relative(fileRootPath, filePath))
  return PathUtil.relative('/', PathUtil.dirname(fullPath))
}
