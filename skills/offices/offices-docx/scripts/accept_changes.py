"""使用 LibreOffice 接受 DOCX 中的全部修订。

CDE 于 2026-12-11 适配：每次使用独立配置，超时或验证失败时不发布输出。
来源为 Anthropic 官方技能；需要 LibreOffice 与 defusedxml。"""

from cli_zh import ChineseParser
import os
import shutil
import subprocess
import tempfile
import zipfile
from pathlib import Path

from defusedxml import ElementTree

from office.soffice import get_soffice_env


ACCEPT_CHANGES_MACRO = """<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE script:module PUBLIC "-//OpenOffice.org//DTD OfficeDocument 1.0//EN" "module.dtd">
<script:module xmlns:script="http://openoffice.org/2000/script" script:name="Module1" script:language="StarBasic">
    Sub AcceptAllTrackedChanges()
        Dim document As Object
        Dim dispatcher As Object

        document = ThisComponent.CurrentController.Frame
        dispatcher = createUnoService("com.sun.star.frame.DispatchHelper")

        dispatcher.executeDispatch(document, ".uno:AcceptAllTrackedChanges", "", 0, Array())
        ThisComponent.store()
        ThisComponent.close(True)
    End Sub
</script:module>"""

_WORD_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
_WORD_2010_NS = "http://schemas.microsoft.com/office/word/2010/wordml"
_REVISION_TAGS = frozenset({
    "ins", "del", "moveFrom", "moveTo", "moveFromRangeStart", "moveFromRangeEnd",
    "moveToRangeStart", "moveToRangeEnd", "pPrChange", "rPrChange", "sectPrChange",
    "tblPrChange", "tblPrExChange", "tblGridChange", "trPrChange", "tcPrChange",
    "cellIns", "cellDel", "cellMerge", "numberingChange", "conflictIns", "conflictDel",
    "customXmlInsRangeStart", "customXmlInsRangeEnd", "customXmlDelRangeStart",
    "customXmlDelRangeEnd", "customXmlMoveFromRangeStart", "customXmlMoveFromRangeEnd",
    "customXmlMoveToRangeStart", "customXmlMoveToRangeEnd",
})


def _remaining_revisions(path: Path) -> list[str]:
    revisions = []
    with zipfile.ZipFile(path) as package:
        if "word/document.xml" not in package.namelist():
            raise ValueError("不是有效 DOCX 包：缺少 word/document.xml")
        for member in package.namelist():
            if not (member.startswith("word/") and member.endswith(".xml")):
                continue
            root = ElementTree.fromstring(package.read(member))
            for element in root.iter():
                namespace, _, name = element.tag[1:].partition("}")
                if namespace in (_WORD_NS, _WORD_2010_NS) and name in _REVISION_TAGS:
                    revisions.append(f"{member}: {name}")
    return revisions


def _setup_libreoffice_macro(profile_dir: Path, timeout: int) -> None:
    result = subprocess.run(
        ["soffice", "--headless", f"-env:UserInstallation={profile_dir.as_uri()}",
         "--terminate_after_init"],
        capture_output=True, text=True, timeout=timeout, check=False,
        env=get_soffice_env(),
    )
    if result.returncode:
        raise RuntimeError(f"LibreOffice 配置初始化失败： {result.stderr.strip()}")
    macro_dir = profile_dir / "user" / "basic" / "Standard"
    if not macro_dir.is_dir():
        raise RuntimeError("LibreOffice 未建立可用的配置目录")
    (macro_dir / "Module1.xba").write_text(ACCEPT_CHANGES_MACRO, encoding="utf-8")


def accept_changes(input_file: str, output_file: str, timeout: int = 30) -> tuple[None, str]:
    input_path = Path(input_file).resolve()
    output_path = Path(output_file).resolve()
    if not input_path.is_file():
        return None, f"错误：未找到输入文件： {input_file}"
    if input_path.suffix.lower() != ".docx" or output_path.suffix.lower() != ".docx":
        return None, "错误：输入与输出都必须为 DOCX 文件"
    if input_path == output_path:
        return None, "错误：请使用独立输出文件以保留原件"
    if timeout <= 0:
        return None, "错误：超时时间必须大于零"

    try:
        has_revisions = bool(_remaining_revisions(input_path))
        output_path.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(prefix="docx-accept-", dir=output_path.parent,
                                         ignore_cleanup_errors=True) as work:
            work_path = Path(work)
            result_path = work_path / "result.docx"
            shutil.copy2(input_path, result_path)
            if has_revisions:
                profile = work_path / "profile"
                profile.mkdir()
                _setup_libreoffice_macro(profile, min(timeout, 10))
                before = (result_path.stat().st_mtime_ns, result_path.stat().st_size)
                result = subprocess.run(
                    ["soffice", "--headless", f"-env:UserInstallation={profile.as_uri()}",
                     "--norestore",
                     "vnd.sun.star.script:Standard.Module1.AcceptAllTrackedChanges?language=Basic&location=application",
                     str(result_path)],
                    capture_output=True, text=True, timeout=timeout, check=False,
                    env=get_soffice_env(),
                )
                if result.returncode:
                    raise RuntimeError(f"LibreOffice 执行失败： {result.stderr.strip()}")
                after = (result_path.stat().st_mtime_ns, result_path.stat().st_size)
                if after == before:
                    raise RuntimeError("LibreOffice 未改写文档副本")
            remaining = _remaining_revisions(result_path)
            if remaining:
                raise RuntimeError("处理后仍存在修订：" + "; ".join(remaining[:5]))
            os.replace(result_path, output_path)
    except subprocess.TimeoutExpired:
        return None, f"错误：LibreOffice 超时，未发布输出： {output_file}"
    except Exception as exc:
        return None, f"错误： {exc}"

    action = "已成功接受全部修订" if has_revisions else "文档没有修订，已复制副本"
    return None, f"{action}: {input_file} -> {output_file}"


if __name__ == "__main__":
    parser = ChineseParser(description="接受 DOCX 文件中的全部修订")
    parser.add_argument("input_file", help="带修订的输入 DOCX 文件")
    parser.add_argument("output_file", help="独立的输出 DOCX 文件")
    parser.add_argument("--timeout", type=int, default=30, help="文档处理超时秒数")
    args = parser.parse_args()
    _, message = accept_changes(args.input_file, args.output_file, args.timeout)
    print(message)
    if message.startswith("错误："):
        raise SystemExit(1)
