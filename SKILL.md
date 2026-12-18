# 读书推荐

用于在 DSH 中查看微信读书里自己读过的书、同步书架、获取个性化或单本书的相关推荐，以及配置此插件的 API key。页面入口是左侧「读书推荐」。

优先调用 `book_recommendations`，页面和工具共用同一组 Host 操作与凭据。无需把密钥写入文件、命令行或系统提示。

1. 首次连接先调用 `{"action":"status"}`。未配置时，告知用户可稍后在「读书推荐 → 连接设置」输入 `wrk-` 开头的 key；用户尚未提供时不要索要或伪造。
2. 用户明确提供 key 并要求配置时，调用 `{"action":"saveKey","apiKey":"用户提供的值"}`。回复仅说明保存状态，不重复密钥。用户也可以自行通过密码输入框配置。
3. 读取书架：`{"action":"shelf"}`（宿主缓存 5 分钟；用户明确要求立即刷新最新书架时可传 `"force":true`）。`books` 包含全部电子书；读过 = `readUpdateTime > 0` 或 `finishReading == 1`；读完 = `finishReading == 1`。不要把书架全部当作读过。
4. `totals.shelf` 是电子书数 + 有声书数 + 非空文章收藏入口数。仅 `books` 可供本页面按阅读记录展示；已从书架移除的历史可能缺失，不声称这是完整终生阅读记录。
5. 获取基于用户阅读记录的推荐：`{"action":"recommend","count":12,"maxIdx":0,"context":"触发本次推荐的用户问题"}`。已有具体书籍 ID 时调用 `{"action":"similar","bookId":"已知ID","count":12,"maxIdx":0,"context":"触发本次推荐的用户问题"}`。用户只给书名且当前书架无匹配时，使用现有 `weread-skills` 的搜索说明取得 ID，不猜 ID。`context` 按 `weread-skills` 1.0.6 规则传入（不含密钥或无关历史）。
6. 推荐翻页使用上次返回的 `nextMaxIdx`；相似推荐同时带 `sessionId`。`hasMore=false` 时结束。推荐可排除读过的书，避免误称 API 返回的所有结果都未读。
7. 用编号列表展示书名、作者、存在的评分或推荐理由。优先用回包的 `readerLink` 作为「打开阅读」；没有它但有 `deepLink` 时展示「查看详情」；两者都没有则不拼接链接。Unix 秒时间戳格式化为 YYYY-MM-DD；阅读时长（其他接口）为秒，格式化为小时分钟。
8. 书籍详情调用 `{"action":"info","bookId":"已知ID"}`，返回 `value.book`，含可用的完整简介、综合评分 `newRating`（已将网关原始评分除以 10，规范化为 0–100，不要再次换算）、评分人数及出版信息；无评分人数或评分缺失不能伪造成 0 分。目录调用 `{"action":"chapters","bookId":"已知ID"}`，返回 `value.chapters`，按原顺序及 `level` 展示层级；未知付费状态不说成免费。两者均只读取，不修改书架或评分。
9. 错误包含 `code` 和中文 `message`；缺失 key、鉴权失败或网络错误时如实说明，不用演示数据代替。若结果携带 `upgradeNotice: true`，先用业务数据完成当前请求再简要提示用户后续可升级；若接口返回 `UPGRADE_REQUIRED` 错误（阻断性升级要求），再暂停后续请求并告知更新微信读书 skill 和插件。

接入遵循现有 `weread-skills` 1.0.6 的微信读书网关协议。其他能力（搜索、笔记、阅读统计等）仍参考现有 `weread-skills` 相应说明；本工具实现书架、推荐、书籍详情和目录。插件密钥保存在 DSH 的 `weread-library/api-key` 凭据记录中，工具会在未配置记录时回退解析 `WEREAD_API_KEY`。该记录不会自动导出到 shell 环境，不要用 shell 读取凭据来绕过工具。
