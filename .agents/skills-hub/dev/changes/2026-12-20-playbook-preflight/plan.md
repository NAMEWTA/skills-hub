# 实施顺序

按[规格](spec.md)和[方案](decisions.md)顺序实施。

1. [引用与范围](tasks/01-references.md)先让 D、E 在旧工具失败，再验证 F、G、C。
2. [依赖比较](tasks/02-compare.md)在同一输出上覆盖 A、B 及异常基线。
3. [示例与接续](tasks/03-resume.md)从使用者入口验证行为，完成安装与发布前检查。

验收后按用户授权关闭开放 Issue，提交、推送并发布补丁。平台结果沿用项目发布记录。
