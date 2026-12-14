#!/usr/bin/env python3
"""在受限环境运行 LibreOffice，并按需提供 AF_UNIX 兼容层。
调用 run_soffice 时自动创建独立配置目录；自行组合参数的调用方须提供 -env:UserInstallation。
绘制文档副本时处理外部文件关系，原输入保持不变。"""
from __future__ import annotations
import contextlib
import os
import re
import shutil
import socket
import subprocess
import tempfile
import zipfile
from collections.abc import Iterable
from pathlib import Path

def get_soffice_env() -> dict:
    env = os.environ.copy()
    env['SAL_USE_VCLPLUGIN'] = 'svp'
    if _needs_shim():
        shim = _ensure_shim()
        env['LD_PRELOAD'] = str(shim)
    return env

def run_soffice(args: Iterable[str], **kwargs) -> subprocess.CompletedProcess:
    args = list(args)
    with contextlib.ExitStack() as stack:
        if not any((str(a).startswith('-env:UserInstallation') for a in args)):
            profile = stack.enter_context(tempfile.TemporaryDirectory(prefix='lo_profile_', ignore_cleanup_errors=True))
            args = [f'-env:UserInstallation={Path(profile).as_uri()}'] + args
        if _draws_the_document(args):
            copies = Path(stack.enter_context(tempfile.TemporaryDirectory(prefix='lo_input_', ignore_cleanup_errors=True)))
            args = [_without_outside_links(str(a), copies / str(i)) for i, a in enumerate(args)]
        return subprocess.run(['soffice'] + args, env=get_soffice_env(), **kwargs)
_SHIM_SO = Path(tempfile.gettempdir()) / 'lo_socket_shim.so'
_DRAWN_FORMATS = frozenset({'pdf', 'png', 'jpg', 'jpeg', 'gif', 'bmp', 'tif', 'tiff', 'webp', 'svg', 'eps', 'emf', 'wmf'})
_WEB_OR_MAIL = re.compile('^(?:https?|mailto):', re.I)
_RELS_NS = 'http://schemas.openxmlformats.org/package/2006/relationships'
_NO_RELS = f'<Relationships xmlns="{_RELS_NS}"/>'.encode()
_MAX_RELS_BYTES = 32 * 1024 * 1024

def _draws_the_document(args: list) -> bool:
    for flag, value in zip(args, args[1:]):
        if str(flag) in ('--convert-to', '-convert-to'):
            return str(value).split(':')[0].lower() in _DRAWN_FORMATS
    return False

def _cut_outside_links(rels: bytes) -> bytes | None:
    from defusedxml import ElementTree
    try:
        root = ElementTree.fromstring(rels)
    except (ElementTree.ParseError, ValueError, LookupError):
        return _NO_RELS
    cut = False
    for entry in root.iter():
        if entry.get('TargetMode', 'Internal') == 'Internal':
            continue
        if _WEB_OR_MAIL.match(entry.get('Target', '')):
            continue
        entry.set('TargetMode', 'External')
        entry.set('Target', 'about:blank')
        cut = True
    if not cut:
        return None
    for element in root.iter():
        element.tag = element.tag.rsplit('}', 1)[-1]
    root.set('xmlns', _RELS_NS)
    return ElementTree.tostring(root)

def _without_outside_links(arg: str, folder: Path) -> str:
    if not os.path.isfile(arg) or not zipfile.is_zipfile(arg):
        return arg
    with open(arg, 'rb') as file:
        if file.read(4) != b'PK\x03\x04':
            return arg
    with zipfile.ZipFile(arg) as package:
        cut = {}
        for member in package.infolist():
            if member.filename.lower().endswith('.rels'):
                try:
                    data = package.read(member) if member.file_size <= _MAX_RELS_BYTES else None
                except Exception:
                    data = None
                rels = _NO_RELS if data is None else _cut_outside_links(data)
                if rels is not None:
                    cut[member.filename] = rels
        if not cut:
            return arg
        folder.mkdir()
        copy = folder / Path(arg).name
        with zipfile.ZipFile(copy, 'w') as out:
            for member in package.infolist():
                entry = zipfile.ZipInfo(member.filename, member.date_time)
                entry.compress_type = member.compress_type
                if member.filename in cut:
                    entry.compress_type = zipfile.ZIP_DEFLATED
                    out.writestr(entry, cut[member.filename])
                else:
                    with package.open(member) as source, out.open(entry, 'w', force_zip64=True) as target:
                        shutil.copyfileobj(source, target)
    return str(copy)

def _needs_shim() -> bool:
    try:
        s = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        s.close()
        return False
    except OSError:
        return True

def _ensure_shim() -> Path:
    if _SHIM_SO.exists():
        return _SHIM_SO
    src = Path(tempfile.gettempdir()) / 'lo_socket_shim.c'
    src.write_text(_SHIM_SOURCE, encoding='utf-8')
    subprocess.run(['gcc', '-shared', '-fPIC', '-o', str(_SHIM_SO), str(src), '-ldl'], check=True, capture_output=True)
    src.unlink()
    return _SHIM_SO
_SHIM_SOURCE = '\n#define _GNU_SOURCE\n#include <dlfcn.h>\n#include <errno.h>\n#include <signal.h>\n#include <stdio.h>\n#include <stdlib.h>\n#include <sys/socket.h>\n#include <unistd.h>\n\nstatic int (*real_socket)(int, int, int);\nstatic int (*real_socketpair)(int, int, int, int[2]);\nstatic int (*real_listen)(int, int);\nstatic int (*real_accept)(int, struct sockaddr *, socklen_t *);\nstatic int (*real_close)(int);\nstatic int (*real_read)(int, void *, size_t);\n\n/* 逐描述符记录状态；大于等于 1024 的描述符直接透传。 */\nstatic int is_shimmed[1024];\nstatic int peer_of[1024];\nstatic int wake_r[1024];            /* accept() 在此阻塞读取 */\nstatic int wake_w[1024];            /* close() 写入以唤醒等待 */\nstatic int listener_fd = -1;        /* 已执行 listen() 的描述符 */\n\n__attribute__((constructor))\nstatic void init(void) {\n    real_socket     = dlsym(RTLD_NEXT, "socket");\n    real_socketpair = dlsym(RTLD_NEXT, "socketpair");\n    real_listen     = dlsym(RTLD_NEXT, "listen");\n    real_accept     = dlsym(RTLD_NEXT, "accept");\n    real_close      = dlsym(RTLD_NEXT, "close");\n    real_read       = dlsym(RTLD_NEXT, "read");\n    for (int i = 0; i < 1024; i++) {\n        peer_of[i] = -1;\n        wake_r[i]  = -1;\n        wake_w[i]  = -1;\n    }\n}\n\n/* 兼容层处理：socket */\nint socket(int domain, int type, int protocol) {\n    if (domain == AF_UNIX) {\n        int fd = real_socket(domain, type, protocol);\n        if (fd >= 0) return fd;\n        /* AF_UNIX 套接字受限时回退到 socketpair()。 */\n        int sv[2];\n        if (real_socketpair(domain, type, protocol, sv) == 0) {\n            if (sv[0] >= 0 && sv[0] < 1024) {\n                is_shimmed[sv[0]] = 1;\n                peer_of[sv[0]]    = sv[1];\n                int wp[2];\n                if (pipe(wp) == 0) {\n                    wake_r[sv[0]] = wp[0];\n                    wake_w[sv[0]] = wp[1];\n                }\n            }\n            return sv[0];\n        }\n        errno = EPERM;\n        return -1;\n    }\n    return real_socket(domain, type, protocol);\n}\n\n/* 兼容层处理：listen */\nint listen(int sockfd, int backlog) {\n    if (sockfd >= 0 && sockfd < 1024 && is_shimmed[sockfd]) {\n        listener_fd = sockfd;\n        return 0;\n    }\n    return real_listen(sockfd, backlog);\n}\n\n/* 兼容层处理：accept */\nint accept(int sockfd, struct sockaddr *addr, socklen_t *addrlen) {\n    if (sockfd >= 0 && sockfd < 1024 && is_shimmed[sockfd]) {\n        /* 阻塞，直到 close() 向唤醒管道写入 */\n        if (wake_r[sockfd] >= 0) {\n            char buf;\n            real_read(wake_r[sockfd], &buf, 1);\n        }\n        errno = ECONNABORTED;\n        return -1;\n    }\n    return real_accept(sockfd, addr, addrlen);\n}\n\n/* 兼容层处理：close */\nint close(int fd) {\n    if (fd >= 0 && fd < 1024 && is_shimmed[fd]) {\n        int was_listener = (fd == listener_fd);\n        is_shimmed[fd] = 0;\n\n        if (wake_w[fd] >= 0) {              /* 解除 accept() 的阻塞 */\n            char c = 0;\n            write(wake_w[fd], &c, 1);\n            real_close(wake_w[fd]);\n            wake_w[fd] = -1;\n        }\n        if (wake_r[fd] >= 0) { real_close(wake_r[fd]); wake_r[fd]  = -1; }\n        if (peer_of[fd] >= 0) { real_close(peer_of[fd]); peer_of[fd] = -1; }\n\n        if (was_listener)\n            _exit(0);                        /* 转换完成后退出 */\n    }\n    return real_close(fd);\n}\n'
if __name__ == '__main__':
    import sys
    result = run_soffice(sys.argv[1:])
    sys.exit(result.returncode)
