"""统一命令行帮助与常见参数错误的中文显示，保留参数和协议名称。"""

_MESSAGES = {
    'usage: ': '用法：',
    'positional arguments': '位置参数',
    'optional arguments': '可选参数',
    'options': '选项',
    'show this help message and exit': '显示帮助并退出',
    'the following arguments are required: %s': '必须提供以下参数：%s',
    'unrecognized arguments: %s': '无法识别的参数：%s',
    'argument %(argument_name)s: %(message)s': '参数 %(argument_name)s：%(message)s',
    '%(prog)s: error: %(message)s\n': '%(prog)s：错误：%(message)s\n',
    'expected one argument': '需要一个参数值',
    'expected at most one argument': '最多接受一个参数值',
    'expected at least one argument': '至少需要一个参数值',
    'expected %s argument': '需要 %s 个参数值',
    'expected %s arguments': '需要 %s 个参数值',
    'one of the arguments %s is required': '必须提供以下参数之一：%s',
    'not allowed with argument %s': '不能与参数 %s 同时使用',
    'invalid choice: %(value)r (choose from %(choices)s)': '无效选项：%(value)r（可选：%(choices)s）',
    'invalid %(type)s value: %(value)r': '%(type)s 类型的值无效：%(value)r',
    'ignored explicit argument %r': '无法接受额外参数值 %r',
    'ambiguous option: %(option)s could match %(matches)s': '选项 %(option)s 不明确，可能对应 %(matches)s',
    'cannot have multiple subparser arguments': '不能定义多个子命令参数组',
}


def localize_argparse(module):
    """仅修改进程中的显示文字，不改变命令结构或退出状态。"""
    module._ = lambda message: _MESSAGES.get(message, message)
    module.ngettext = lambda singular, plural, number: _MESSAGES.get(
        singular if number == 1 else plural, singular if number == 1 else plural
    )
