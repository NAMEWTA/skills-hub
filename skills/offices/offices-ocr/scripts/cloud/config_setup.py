#!/usr/bin/env python3
"""只读核对 GLM 部署状态，不写配置，也不输出任何密钥片段。"""

import argparse
import json
import os


class ChineseParser(argparse.ArgumentParser):
    """使用中文说明；show、validate 保持原命令接口。"""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, add_help=False, **kwargs)
        self._positionals.title = "位置参数"
        self._optionals.title = "可选参数"
        self.add_argument("-h", "--help", action="help", help="显示帮助并退出")

    def format_help(self):
        return super().format_help().replace("usage:", "用法：")

    def format_usage(self):
        return super().format_usage().replace("usage:", "用法：")

    def error(self, message):
        for original, translated in (
            ("the following arguments are required:", "缺少必需参数："),
            ("unrecognized arguments:", "无法识别的参数："),
            ("expected one argument", "需要提供一个值"),
            ("argument ", "参数 "),
        ):
            message = message.replace(original, translated)
        self.exit(2, f"{self.format_usage()}参数错误：{message}\n")


def main():
    parser = ChineseParser(description="只读检查 GLM-OCR 部署配置，不显示密钥。")
    parser.add_argument("command", metavar="命令", help="show 显示状态；validate 在凭据缺失时返回失败")
    args = parser.parse_args()
    if args.command not in ("show", "validate"):
        parser.error("命令必须为 show 或 validate。")
    configured = bool(os.environ.get("ZHIPU_API_KEY", "").strip())
    print(json.dumps({"ZHIPU_API_KEY": "configured" if configured else "missing"}))
    if args.command == "validate" and not configured:
        parser.exit(1, "部署环境未提供 ZHIPU_API_KEY；本命令未写入任何配置。\n")


if __name__ == "__main__":
    main()
