# 08 项目版本与自动迁移

2026-12-13 在 Windows、Node.js 24.21.0、npm 12.0.2 本地执行。基线 `ae29961`，候选来自同一工作区，包版本均为 `0.1.59`。覆盖 [M1 至 M7、M9、M10](../validation.md#m-版本与迁移)。

## 初次安装与升级

`install.mjs` 和 `cli.mjs` 共用项目识别与安装计划。`scripts/init-persistence.mjs` 同时预检两处根，先移动旧目录，再按选择写入导航。版本在本体、导航与链接核对之后写入。只选独立上游时不创建业务域。只清理安装锁失败时保留已验证结果并告警。

- 用 `node --test tests/project-migration.test.mjs` 验证。首批七个用例在原实现失败。旧 Home 受管忽略段补测后共八项。独立审查又复现六处缺口，修正前六项失败，修正后迁移专项 **14 项全部通过**。
- 覆盖新装、已有技能但版本未知、已知版本、孤立记录、无效版本、选择部分技能、相同版本且无变化。交互、预览、取消与实际写入分列。实际包升级对照见 [07](07-integration.md)。
- 覆盖旧四域和隐藏文件、非领域资料、同域冲突、文件和联接占位、已登记工作树、移动和写入失败、链接失败、版本写入失败及重跑。硬链接共享待更新文件会被拒绝，未改动的文件不重写。检查当前仓工作树和旧 dev 工作树目录内一级外仓指针，不递归扫描任意业务文件。
- 在 Git 夹具核对原 Home 受管段、本机覆盖、开发工作树和 `/temp/`。中断导致旧目录消失时仍按已存在的新域补齐保护。无选择、非法选择和预览均不写入。

## 边界

`node --test tests/project-migration.test.mjs tests/install.test.mjs tests/persistence-initialization.test.mjs tests/cli.test.mjs tests/ops-installation.test.mjs` 共 149 项，141 通过、4 跳过、4 失败。未将四个需要真实相对目录链接的 Windows 权限失败计入通过，详见 [07](07-integration.md)。断电与外部并发替换不承诺跨文件原子性。
