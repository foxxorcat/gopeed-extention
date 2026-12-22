import test from 'node:test'
import assert from 'node:assert/strict'

import { DEFAULT_SHARE_NAME, getFileDir, getShareLayout } from '../src/path.js'

const folder = (name, parent = '/') => ({ server_filename: name, path: `${parent}${parent.endsWith('/') ? '' : '/'}${name}`, isdir: 1 })
const file = (name, parent = '/') => ({ server_filename: name, path: `${parent}${parent.endsWith('/') ? '' : '/'}${name}`, isdir: 0 })

test('a single top-level folder named like the share becomes the resource root', () => {
  // 反馈中的百度分享：title=/3d红蓝，根目录列表只有 DIR /3d红蓝
  const layout = getShareLayout('3d红蓝', '/', [folder('3d红蓝')])
  assert.deepEqual(layout, { name: '3d红蓝', fileRootPath: '/3d红蓝' })

  assert.equal(getFileDir('/3d红蓝/好评后有福利.txt', layout.fileRootPath), '')
  assert.equal(
    getFileDir('/3d红蓝/★★★ 3D 视频 ★★★/左右 7部/完美解码.exe', layout.fileRootPath),
    '★★★ 3D 视频 ★★★/左右 7部'
  )
  assert.equal(getFileDir('/3d红蓝/【左右视频转红蓝方法】/左右转红蓝方法.txt', layout.fileRootPath), '【左右视频转红蓝方法】')
})

test('a single shared file is downloaded directly instead of inside a same-named directory', () => {
  const layout = getShareLayout('报告.pdf', '/', [file('报告.pdf')])
  assert.deepEqual(layout, { name: '', fileRootPath: '/' })
  assert.equal(getFileDir('/报告.pdf', layout.fileRootPath), '')
})

test('multiple top-level entries are kept below a share root with a distinct name', () => {
  const entries = [folder('资料'), file('说明.txt')]
  const layout = getShareLayout('我的分享', '/', entries)
  assert.deepEqual(layout, { name: '我的分享', fileRootPath: '/' })
  assert.equal(getFileDir('/资料/子目录/a.txt', layout.fileRootPath), '资料/子目录')
  assert.equal(getFileDir('/说明.txt', layout.fileRootPath), '')

  // 标题与其中一个顶层目录同名时，合成根目录改名，避免与真实子目录重名。
  const colliding = getShareLayout('资料', '/', entries)
  assert.deepEqual(colliding, { name: '资料等', fileRootPath: '/' })
  assert.equal(getFileDir('/资料/子目录/a.txt', colliding.fileRootPath), '资料/子目录')
})

test('a differently named recommended top folder is not removed', () => {
  const layout = getShareLayout('自定义标题', '/', [folder('实际目录')])
  assert.deepEqual(layout, { name: '自定义标题', fileRootPath: '/' })
  assert.equal(getFileDir('/实际目录/a.txt', layout.fileRootPath), '实际目录')
})

test('a root listing with more pages is not treated as a single-entry root', () => {
  const layout = getShareLayout('相册', '/', [folder('相册')], true)
  assert.deepEqual(layout, { name: '相册', fileRootPath: '/' })
  assert.equal(getFileDir('/相册/a.jpg', layout.fileRootPath), '相册')
})

test('personal cloud files are relative to the selected directory', () => {
  assert.equal(getFileDir('/我的资源/文件.txt', '/我的资源'), '')
  assert.equal(getFileDir('/我的资源/子目录/文件.txt', '/我的资源'), '子目录')
  assert.equal(getFileDir('/我的资源/a/b/c.txt', '/我的资源'), 'a/b')
})

test('personal cloud root keeps the folder structure below the root resource', () => {
  assert.equal(getFileDir('/相册/2026/a.jpg', '/'), '相册/2026')
  assert.equal(getFileDir('/文件.txt', '/'), '')
})

test('missing share name keeps the existing fallback name', () => {
  const layout = getShareLayout('', '/', [])
  assert.equal(layout.name, DEFAULT_SHARE_NAME)
  assert.equal(layout.fileRootPath, '/')
})
