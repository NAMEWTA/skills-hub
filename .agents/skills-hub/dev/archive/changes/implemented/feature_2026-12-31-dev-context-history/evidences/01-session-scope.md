# 限定会话文件范围核对

[对应票据](../tasks/01-session-scope.md) · Windows，Node.js 24.21.0，2026-12-31 本地工作树

用 `node --test tests/dev-session-history.test.mjs` 验证项目归属、目录筛选和命令行。错属样本指向不存在的文件，若工具查询其属性会失败。拦截打开、读取和目录枚举后，合法样本仍能返回文件属性。列举示例移至 `--help`。Windows PowerShell 5.1 实测局部 UTF-8 设置能传递中文会话 ID，结束后恢复原管道编码。四种宿主的真实会话发现依赖宿主提供已限定元数据，本轮未访问私人原件。
