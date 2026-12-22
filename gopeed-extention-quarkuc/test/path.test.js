import test from 'node:test'
import assert from 'node:assert/strict'

import { DEFAULT_SHARE_NAME, getFileDir, getShareLayout } from '../src/path.js'

const folder = (file_name) => ({ file_name, file_type: 0 })
const file = (file_name) => ({ file_name, file_type: 1 })

test('a single top-level folder named like the share becomes the resource root', () => {
  // 夸克分享：标题「拾月提权」，根目录只有一个同名文件夹，里面直接是压缩包
  const layout = getShareLayout('拾月提权', [folder('拾月提权')])
  assert.deepEqual(layout, { name: '拾月提权', stripTopDir: true })
  assert.equal(getFileDir('/拾月提权/拾玥提权_1.0.51.zip', layout.stripTopDir), '')
})

test('files below the resource root keep only their path relative to it', () => {
  // UC 分享：标题和唯一的顶层文件夹都是「VMOS Pro」，里面直接是两个 apk
  const layout = getShareLayout('VMOS Pro', [folder('VMOS Pro')])
  assert.equal(layout.stripTopDir, true)
  assert.equal(getFileDir('/VMOS Pro/VMOS Pro 3.0.9 官版.apk', true), '')
  assert.equal(getFileDir('/VMOS Pro/VMOS助手v3.2.7.apk', true), '')
  assert.equal(getFileDir('/VMOS Pro/子目录/文件.apk', true), '子目录')
  assert.equal(getFileDir('/VMOS Pro/一级/二级/文件.apk', true), '一级/二级')
})

test('a share containing only one file does not create a directory named after the file', () => {
  // UC 分享：标题就是唯一的顶层文件
  const layout = getShareLayout('VMOS助手v3.2.7.apk', [file('VMOS助手v3.2.7.apk')])
  assert.deepEqual(layout, { name: '', stripTopDir: false })
  assert.equal(getFileDir('/VMOS助手v3.2.7.apk', layout.stripTopDir), '')
})

test('multiple top-level entries are all kept below the share title', () => {
  const entries = [folder('资料'), folder('视频'), file('说明.txt')]
  const layout = getShareLayout('我的分享', entries)
  assert.deepEqual(layout, { name: '我的分享', stripTopDir: false })
  assert.equal(getFileDir('/资料/文档/a.pdf', layout.stripTopDir), '资料/文档')
  assert.equal(getFileDir('/视频/a.mp4', layout.stripTopDir), '视频')
  assert.equal(getFileDir('/说明.txt', layout.stripTopDir), '')
})

test('a differently named top-level folder is not removed', () => {
  const layout = getShareLayout('自定义分享标题', [folder('实际目录')])
  assert.deepEqual(layout, { name: '自定义分享标题', stripTopDir: false })
  assert.equal(getFileDir('/实际目录/a.txt', layout.stripTopDir), '实际目录')
})

test('an incomplete root listing is never treated as a single-entry root', () => {
  const layout = getShareLayout('相册', [folder('相册')], false)
  assert.deepEqual(layout, { name: '相册', stripTopDir: false })
  assert.equal(getFileDir('/相册/a.jpg', layout.stripTopDir), '相册')
})

test('missing share title keeps the existing fallback name', () => {
  assert.equal(getShareLayout(undefined).name, DEFAULT_SHARE_NAME)
  assert.equal(getShareLayout('').name, '分享文件')
})

test('getFileDir handles file paths without a parent directory', () => {
  assert.equal(getFileDir('/文件.txt'), '')
  assert.equal(getFileDir('/目录/文件.txt'), '目录')
  assert.equal(getFileDir('', false), '')
})
