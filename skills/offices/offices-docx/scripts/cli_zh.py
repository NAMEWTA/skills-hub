"""命令行中文说明；保留参数名称、值与程序接口。"""
import argparse


class ChineseParser(argparse.ArgumentParser):
    def __init__(self, *args, **kwargs):
        kwargs.setdefault("add_help", False)
        super().__init__(*args, **kwargs)
        self._positionals.title = "位置参数"
        self._optionals.title = "可选参数"
        if not kwargs["add_help"]:
            self.add_argument("-h", "--help", action="help", help="显示帮助并退出")

    def format_help(self):
        return super().format_help().replace("usage:", "用法：")

    def format_usage(self):
        return super().format_usage().replace("usage:", "用法：")

    def error(self, message):
        for source, target in (
            ("the following arguments are required:", "缺少必需参数："),
            ("unrecognized arguments:", "无法识别的参数："),
            ("expected one argument", "需要一个参数值"),
            ("expected at least one argument", "至少需要一个参数值"),
            ("invalid int value:", "无效整数："),
            ("invalid float value:", "无效数值："),
            ("invalid choice:", "无效选项："),
            ("choose from", "可选值为"),
            ("not allowed with argument", "不能与此参数同时使用"),
            ("argument ", "参数 "),
        ):
            message = message.replace(source, target)
        self.exit(2, f"{self.format_usage()}参数错误：{message}\n")
