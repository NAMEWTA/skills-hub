# 跨平台验证与静态制品的常见误判

## 项目根的目录别名

macOS 子进程的当前目录可能以 `/private/var` 开头，而调用方传入的草稿绝对地址从 `/var` 开始。两者可指向同一项目。仅按字符串算相对路径，会在读取正文前误报越界，导致许多不同断言同时失败。见 [0.1.92 运行](https://github.com/NAMEWTA/skills-hub/actions/runs/52217441638)。

核对[学习记录入口](../../../../../skills/learning/learning-tutor/scripts/journal.mjs)时，只将路径前缀解析到实际项目根，再逐段检查根以下的原路径，并用同一项目相对路径读取。直接对整份草稿求真实路径会先消掉项目内的链接，掩盖本应拒绝的输入。[三组对照](../../../../../tests/learning-tutor.test.mjs)覆盖上层目录别名、项目内联接到本项目子目录和外部草稿。

## 两个文件状态查询可能给出不同设备编号

Windows Node 22.14 上对同一日志锁文件，`lstatSync` 返回 0 设备编号而 `fstatSync` 返回非零，inode 一致。写入者因此将原文件误判为已替换。现行修正限定 Windows 一侧设备编号不可用的情况，继续检查同一 inode、正常文件及路径边界。用最低支持的真实 Node 从工具入口重跑应用和 pending 恢复场景。 [写入存储](../../../../../skills/home/home-project-changelog/scripts/storage.mjs) · [实际 Node 22.14 复验](../../archive/changes/implemented/feature_2026-12-02-home-website/evidences/03-refresh-deploy.md)

## Windows 符号链接权限有两种验证边界

真实安装的 EPERM 来自兼容链接创建路径，技能本体仍可用。异常回滚用例还需要测试夹具能实际创建链接，进而模拟路径被改指。遇到这组用例失败，在同主机、同 Node 执行未改动提交的同一用例，记录未经修改的基线结果。对外分别报告技能本体、软链和用例。2026-12-02 核对 `43440e5` 与 `7e26abf`，同两个回滚用例在当前 Windows 权限下失败。[安装指导](../../../../../docs/usage/installation.md) · [当前验收](../../archive/changes/implemented/feature_2026-12-02-home-website/evidence.md)

现行回滚测试可以用 Windows 目录联接模拟重定向。联接指向绝对位置，不能替代相对链接在项目整体移动后的可用性验证。生产安装仍只尝试相对目录符号链接。检查 `skipped` 对应的 EPERM 警告、本体文件和退出状态，其他写入出错仍须核对回滚。详见[安装用例](../../../../../tests/install.test.mjs)。

2026-12-03 将同一 tarball 送入本机 Ubuntu 虚拟机，单装、整域与从旧版升级都生成可解析的相对链接，Windows 当时受限的 23 个安装与回滚用例在 Ubuntu 逐项通过。这种核对保留了真实安装路径，也能实际检查 POSIX 子进程的信号与回收。[两端制品与信号](../../archive/changes/implemented/feature_2026-12-03-upstream-dev-methods/evidences/11-routing.md)

## 锁定包名和版本仍需核对实际制品

删除 `package-lock.json` 中的官方 tarball 地址后，空工程安装需要重新查询注册表的版本元数据。实测该路径出现 `ETARGET`，已有节点模块及原 tarball 路径可构建。现有结构检查允许精确包名、版本、官方 tarball 和 SHA-512 组合。实测以实际 npm 包安装新网站，执行 `npm ci` 后用 Node 22.14 构建。后续修改锁或模板时，旧工程重跑可作对照，重新验收应从空依赖目录开始。[锁文件门禁](../../../../../docs/maintenance/skill-quality.md#本地检查与构建) · [实际分发验收](../../archive/changes/implemented/feature_2026-12-02-home-website/evidences/01-catalog.md)

当时的原始运行输出在各轮项目 `temp/dev/`，已迁移项目从 `temp/skills-hub/dev/` 查找。时间与宿主会话指针见[反思记录](../reflection-2026-12-02.md)。

## 单装只交付方法的领域

2026-12-26 接入技术专项时，动态目录发现已能列出和复制 `tech-ios`，但单装预览显示“版本未知”，实装缺少统一入口和版本。原因是 [planPersistence](../../../../../scripts/init-persistence.mjs) 在持久化领域集合为空时提前返回。混装 dev 会绕过该分支，单测整域全选无法发现。独立诊断也曾将新领域拒为未知参数。

增加同类安装选择时分别检查三处。目录发现控制可选项，业务导航选择控制各域记录，统一入口和版本仍适用于没有业务导航的包。不得为了写版本给专项新增业务模板。[独立盘点](../../../../../skills/tools/tools-doctor/scripts/inspect.mjs) 只检查有持久化职责的导航。

用[单项和混装回归](../../../../../tests/persistence-initialization.test.mjs)、[诊断回归](../../../../../tests/tools-doctor.test.mjs)核实预览零写入、空项目单装只有共享入口与版本、重装不动错误索引、混装仍补齐 Dev 导航。已有备份或其他领域的忽略项可合法保留。

变更根导航后，若 doctor 测试报告“保留人工导航”，先用发布标签的模板原件核对。旧模板按[已知内容摘要](../../../../../skills/tools/tools-doctor/scripts/history.mjs)识别，不能从新模板换几个词来模拟旧版。用[真实旧版与自定义对照](../../../../../tests/doctor.test.mjs)同时验证升级与用户内容保留。

## 默认并发下的 Git 检查超时

Windows 完整回归里，凭据夹具、Home 登记与工作树检查报错时，先看最初的 Git 子进程。只看最后的断言，容易把读取超时误认为凭据不存在、登记错误或功能缺失。检查 `ETIMEDOUT`、`GIT_CHECK_FAILED` 和子进程状态缺失，核对同一输入是否在不同运行中失败。

保留整轮日志和原断言。按日志里的测试文件和用例名用 `node --test --test-concurrency=1 --test-name-pattern="用例名" tests/对应文件.test.mjs` 单独复验。串行仍失败时调查真实差异。串行通过只能说明该条件下成功，不自动归因、放宽超时或将原轮标为通过。见[两轮检查与逐项复验](../../archive/changes/implemented/refactor_2026-12-26-playbook-cycles/evidences/verify.md)。

[统一全量检查](../../../../../scripts/check.mjs)在 Windows 上限制测试文件并行度。并行度只影响资源争用，无法保证某个 Git 调用一定成功。复验时保留失败的用例名和首个错误，核对是否同一组输入，并分开报告。

任务索引复建断言有差异时单独取证。2026-12-26 本机追加回归里，[任务关闭后重建索引](../../../../../tests/home-tasks.test.mjs)观察到原 status.tsv 只有表头，重建后含实际任务行。串行复验通过。该差异没有 Git 超时证据，不能合并归因。再遇时保留操作返回值、写入告警、原任务与重建前后两份视图，先查索引落盘过程，不能按空表删原任务。

## 单装与跨域路径混淆

复现时在空目录只装一个包，再加入同域可选包，最后验证用户指定的组合。原工作区已有整套技能和旧数据，会掩盖必需文件缺失。逐项核对安装清单、导航、实际写入和预检结果，尤其注意脚本的分段拼接及模板落点。

四份剧本允许点名开发方法。单装时缺少的是可选能力，不能把预检中的缺口当作必装依赖，也不能通过跳过识别让预检表面通过。装入开发方法后核对相同步骤能解析。两种情况下都禁止写入或链接外域记录。技术专项单装仍只使用共享入口。诊断脚本保护旧路径或忽略敏感文件时，核实具体用途，避免删掉保护规则。

复验入口为[路径检查](../../../../../tests/persistence-roots.test.mjs)、[剧本预检](../../../../../tests/playbook.test.mjs)、[安装初始化](../../../../../tests/persistence-initialization.test.mjs)与[制品检查](../../../../../scripts/check-package.mjs)。若动态路径无法由静态检查识别，增加行为用例。

2026-12-26 复核时，整包安装检查已通过，导航初始化用例仍发现共享入口和工具导航超过 400 个非空白字符。缩短模板，保留原有预算。原 Dev 与 System 导航测试要求互链，现改为两侧均不得指向对方。新 Home 入口按独立安装编写。旧项目升级时，用户原有入口由项目维护，只迁移其中已明确使用的旧命令，不用新版模板覆盖整篇。两者分别查[新装](../../../../../tests/persistence-initialization.test.mjs)和[旧版迁移](../../../../../tests/doctor-home-upgrade.test.mjs)。
