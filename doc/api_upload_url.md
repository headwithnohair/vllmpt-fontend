# 获取 MinIO 预签名上传 URL

## 基本信息

| 项目 | 内容 |
|------|------|
| **接口路径** | `POST /api/file/upload/UploadUrl` |
| **Content-Type** | `application/json` |
| **鉴权** | 无（开发环境） |

## 请求参数（Request Body）

```json
{
  "fileName": "string（必填，上传文件的原始文件名）"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `fileName` | `String` | 是 | 需要上传的文件名，如 `photo.jpg`、`document.pdf` |

## 请求示例

```json
{
  "fileName": "avatar.png"
}
```

## 响应参数

统一响应格式：

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | `Integer` | 状态码，`200` 表示成功 |
| `message` | `String` | 提示信息，成功时为 `"Success"` |
| `data` | `Object` | 响应数据 |

`data` 字段内容：

| 字段 | 类型 | 说明 |
|------|------|------|
| `objectName` | `String` | 服务端生成的对象名（UUID + 原始文件名），**前端上传时需原样传给 MinIO** |
| `presignedUrl` | `String` | MinIO 预签名 PUT 上传地址，**5 分钟内有效** |

## 响应示例（成功）

```json
{
  "code": 200,
  "message": "Success",
  "data": {
    "objectName": "a1b2c3d4-e5f6-7890-abcd-ef1234567890_avatar.png",
    "presignedUrl": "http://localhost:9000/vllmpt-temp/a1b2c3d4-e5f6-7890-abcd-ef1234567890_avatar.png?X-Amz-Algorithm=..."
  }
}
```

## 响应示例（失败）

```json
{
  "code": 500,
  "message": "无法获取MinIo链接",
  "data": null
}
```

## 前端调用流程

```
1. POST /api/file/upload/UploadUrl  传入 {"fileName": "xxx.png"}
   → 拿到 objectName 和 presignedUrl

2. PUT {presignedUrl}  直接向 MinIO 上传文件（header 不带额外鉴权）
   → 文件存入 MinIO bucket: vllmpt-temp

3. 后续可通过 objectName 下载文件
```

## 注意事项

- `presignedUrl` 有效期为 **5 分钟**，超时需重新请求
- `objectName` 格式为 `UUID_原始文件名`，由服务端生成，前端不可自行拼接
- 上传到 MinIO 时使用 **PUT** 方法，不需要额外带 token
- bucket 名称为 `vllmpt-temp`
