# 文件向量化入库

## 基本信息

| 项目 | 内容 |
|------|------|
| **接口路径** | `POST /api/indexAction/file` |
| **Content-Type** | `application/json` |
| **鉴权** | 无（开发环境） |

## 接口说明

将已上传到 MinIO 临时桶的文件移入持久桶，然后根据 MimeType 匹配对应的文件解析器，对文件内容进行拆分和向量化入库。

## 调用流程（前端配合）

```
1. POST /api/file/upload/UploadUrl     → 获取 objectName 和 presignedUrl
2. PUT {presignedUrl}                   → 直接向 MinIO 上传文件
3. POST /api/indexAction/file           → 传入本接口，触发解析和向量化入库
```

## 请求参数（Request Body）

```json
{
  "objectName": "string（必填）",
  "fileSize": 0,
  "MimeType": "string（必填）",
  "businessId": "string（可选）",
  "etag": "string（必填）"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `objectName` | `String` | **是** | 步骤 1 中服务端返回的对象名，如 `uuid_xxx.png` |
| `fileSize` | `Long` | 否 | 文件大小（字节） |
| `MimeType` | `String` | **是** | 文件的 MIME 类型，如 `text/plain`、`text/markdown`、`application/pdf` |
| `businessId` | `String` | 否 | 业务标识，如会话 ID 或用户 ID |
| `etag` | `String` | **是** | 文件上传后 MinIO 返回的 ETag 值，用于校验文件完整性 |

### 当前支持的 MimeType

| MimeType | 说明 |
|----------|------|
| `text/plain` | 纯文本文件 |
| `text/markdown` | Markdown 文件 |

> 其他类型（如 PDF、Word）暂未实现对应的解析器，传入会报错。

## 请求示例

```json
{
  "objectName": "a1b2c3d4-e5f6-7890-abcd-ef1234567890_doc.txt",
  "fileSize": 2048,
  "MimeType": "text/plain",
  "businessId": "session_123456",
  "etag": "d41d8cd98f00b204e9800998ecf8427e"
}
```

## 响应参数

统一响应格式：

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | `Integer` | 状态码，`200` 表示成功 |
| `message` | `String` | 提示信息 |
| `data` | `String` | 文件在持久桶中的最终路径（`finalObjectName`） |

## 响应示例（成功）

```json
{
  "code": 200,
  "message": "Success",
  "data": "word/20260709/a1b2c3d4-e5f6-7890-abcd-ef1234567890_doc.txt"
}
```

## 响应示例（失败）

```json
{
  "code": 500,
  "message": "Unsupported type: application/pdf",
  "data": null
}
```

## 注意事项

1. **上传顺序不可乱**：必须先调用 `/api/file/upload/UploadUrl` 获取预签名 URL 并完成上传，再调用本接口
2. **ETag 校验**：后端会校验 `etag` 与 MinIO 中文件的一致性，请传入步骤 2 上传后 MinIO 响应中的 `ETag` 值
3. **MimeType 白名单**：目前仅支持 `text/plain` 和 `text/markdown`，传入不支持的类型会返回 500 错误
4. **objectName 必须一致**：请求中的 `objectName` 必须与步骤 1 返回的值完全一致
5. **文件从临时桶移除**：调用成功后，文件会从 `vllmpt-temp` 桶移动到 `vllmpt-data` 桶，临时桶中的文件会被删除
