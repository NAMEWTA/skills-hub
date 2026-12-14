"""检查 Word 的模式、空白保留、修订标签、标识范围、样式与批注配对。"""
from helpers import diagnostic_zh
import random
import re
import tempfile
import zipfile
from collections import Counter
from pathlib import Path
import defusedxml.minidom
import lxml.etree
from helpers import one_line, safe_extract
from .base import BaseSchemaValidator

class DOCXSchemaValidator(BaseSchemaValidator):
    WORD_2006_NAMESPACE = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
    W14_NAMESPACE = 'http://schemas.microsoft.com/office/word/2010/wordml'
    W16CID_NAMESPACE = 'http://schemas.microsoft.com/office/word/2016/wordml/cid'
    ELEMENT_RELATIONSHIP_TYPES = {}

    def validate(self):
        if not self.validate_xml():
            return False
        all_valid = True
        if not self.validate_namespaces():
            all_valid = False
        if not self.validate_unique_ids():
            all_valid = False
        if not self.validate_file_references():
            all_valid = False
        if not self.validate_content_types():
            all_valid = False
        if not self.validate_against_xsd():
            all_valid = False
        if not self.validate_whitespace_preservation():
            all_valid = False
        if not self.validate_deletions():
            all_valid = False
        if not self.validate_insertions():
            all_valid = False
        if not self.validate_all_relationship_ids():
            all_valid = False
        if not self.validate_id_constraints():
            all_valid = False
        if not self.validate_comment_markers():
            all_valid = False
        if not self.validate_style_ids():
            all_valid = False
        self.compare_paragraph_counts()
        return all_valid

    def validate_whitespace_preservation(self):
        errors = []
        for xml_file in self.xml_files:
            if xml_file.name != 'document.xml':
                continue
            try:
                root = lxml.etree.parse(str(xml_file)).getroot()
                for elem in root.iter(f'{{{self.WORD_2006_NAMESPACE}}}t'):
                    if elem.text:
                        text = elem.text
                        if re.search('^[ \\t\\n\\r]', text) or re.search('[ \\t\\n\\r]$', text):
                            xml_space_attr = f'{{{self.XML_NAMESPACE}}}space'
                            if xml_space_attr not in elem.attrib or elem.attrib[xml_space_attr] != 'preserve':
                                text_preview = repr(text)[:50] + '...' if len(repr(text)) > 50 else repr(text)
                                errors.append(f"  {xml_file.relative_to(self.unpacked_dir)}：行 {elem.sourceline}：带前后空白的 w:t 缺少 xml:space='preserve'：{text_preview}")
            except (lxml.etree.XMLSyntaxError, Exception) as e:
                errors.append(f'  {xml_file.relative_to(self.unpacked_dir)}: 错误：{e}')
        if errors:
            print(f'未通过：发现 {len(errors)} 项空白保留问题：')
            for error in errors:
                print(diagnostic_zh(error))
            return False
        else:
            if self.verbose:
                print('通过：需保留的空白均已正确标记')
            return True

    def validate_deletions(self):
        errors = []
        for xml_file in self.xml_files:
            if xml_file.name != 'document.xml':
                continue
            try:
                root = lxml.etree.parse(str(xml_file)).getroot()
                namespaces = {'w': self.WORD_2006_NAMESPACE}
                for t_elem in root.xpath('.//w:del//w:t', namespaces=namespaces):
                    if t_elem.text:
                        text_preview = repr(t_elem.text)[:50] + '...' if len(repr(t_elem.text)) > 50 else repr(t_elem.text)
                        errors.append(f'  {xml_file.relative_to(self.unpacked_dir)}：行 {t_elem.sourceline}：<w:del> 内存在不应使用的 <w:t>：{text_preview}')
                for instr_elem in root.xpath('.//w:del//w:instrText', namespaces=namespaces):
                    text_preview = repr(instr_elem.text or '')[:50] + '...' if len(repr(instr_elem.text or '')) > 50 else repr(instr_elem.text or '')
                    errors.append(f'  {xml_file.relative_to(self.unpacked_dir)}：行 {instr_elem.sourceline}：<w:del> 内的 <w:instrText> 应改用 <w:delInstrText>：{text_preview}')
            except (lxml.etree.XMLSyntaxError, Exception) as e:
                errors.append(f'  {xml_file.relative_to(self.unpacked_dir)}: 错误：{e}')
        if errors:
            print(f'未通过：发现 {len(errors)} 项删除修订问题：')
            for error in errors:
                print(diagnostic_zh(error))
            return False
        else:
            if self.verbose:
                print('通过：删除修订内未发现不适用的 w:t')
            return True

    def count_paragraphs_in_unpacked(self):
        count = 0
        for xml_file in self.xml_files:
            if xml_file.name != 'document.xml':
                continue
            try:
                root = lxml.etree.parse(str(xml_file)).getroot()
                paragraphs = root.findall(f'.//{{{self.WORD_2006_NAMESPACE}}}p')
                count = len(paragraphs)
            except Exception as e:
                print(f'统计解包文档段落失败：{e}')
        return count

    def count_paragraphs_in_original(self):
        original = self.original_file
        if original is None:
            return 0
        count = 0
        try:
            with tempfile.TemporaryDirectory() as temp_dir:
                with zipfile.ZipFile(original, 'r') as zip_ref:
                    safe_extract(zip_ref, Path(temp_dir))
                doc_xml_path = temp_dir + '/word/document.xml'
                root = lxml.etree.parse(doc_xml_path).getroot()
                paragraphs = root.findall(f'.//{{{self.WORD_2006_NAMESPACE}}}p')
                count = len(paragraphs)
        except Exception as e:
            print(f'统计原件段落失败：{e}')
        return count

    def validate_insertions(self):
        errors = []
        for xml_file in self.xml_files:
            if xml_file.name != 'document.xml':
                continue
            try:
                root = lxml.etree.parse(str(xml_file)).getroot()
                namespaces = {'w': self.WORD_2006_NAMESPACE}
                invalid_elements = root.xpath('.//w:ins//w:delText[not(ancestor::w:del)]', namespaces=namespaces)
                for elem in invalid_elements:
                    text_preview = repr(elem.text or '')[:50] + '...' if len(repr(elem.text or '')) > 50 else repr(elem.text or '')
                    errors.append(f'  {xml_file.relative_to(self.unpacked_dir)}：行 {elem.sourceline}：<w:ins> 内发现不适用的 <w:delText>：{text_preview}')
            except (lxml.etree.XMLSyntaxError, Exception) as e:
                errors.append(f'  {xml_file.relative_to(self.unpacked_dir)}: 错误：{e}')
        if errors:
            print(f'未通过：发现 {len(errors)} 项插入修订问题：')
            for error in errors:
                print(diagnostic_zh(error))
            return False
        else:
            if self.verbose:
                print('通过：插入修订内未发现未正确嵌套的 w:delText')
            return True

    def compare_paragraph_counts(self):
        new_count = self.count_paragraphs_in_unpacked()
        if self.original_file is None:
            print(f'\n段落数：{new_count}')
            return
        original_count = self.count_paragraphs_in_original()
        diff = new_count - original_count
        diff_str = f'+{diff}' if diff > 0 else str(diff)
        print(f'\n段落数：{original_count} → {new_count} ({diff_str})')

    def _parse_id_value(self, val: str, base: int=16) -> int:
        return int(val, base)

    def validate_id_constraints(self):
        errors = []
        para_id_attr = f'{{{self.W14_NAMESPACE}}}paraId'
        durable_id_attr = f'{{{self.W16CID_NAMESPACE}}}durableId'
        for xml_file in self.xml_files:
            try:
                tree = lxml.etree.parse(str(xml_file))
                is_numbering = lxml.etree.QName(tree.getroot()).localname == 'numbering'
                for elem in tree.iter():
                    if (val := elem.get(para_id_attr)):
                        try:
                            if self._parse_id_value(val, base=16) >= 2147483648:
                                errors.append(f'  {xml_file.name}:{elem.sourceline}: paraId={val} >= 0x80000000')
                        except ValueError:
                            errors.append(f'  {xml_file.name}:{elem.sourceline}: paraId={val} 不是合法十六进制数')
                    if (val := elem.get(durable_id_attr)):
                        if is_numbering:
                            try:
                                if self._parse_id_value(val, base=10) >= 2147483647:
                                    errors.append(f'  {xml_file.name}:{elem.sourceline}: durableId={val} >= 0x7FFFFFFF')
                            except ValueError:
                                errors.append(f'  {xml_file.name}:{elem.sourceline}: durableId={val} 在编号部件中必须采用十进制')
                        else:
                            try:
                                if self._parse_id_value(val, base=16) >= 2147483647:
                                    errors.append(f'  {xml_file.name}:{elem.sourceline}: durableId={val} >= 0x7FFFFFFF')
                            except ValueError:
                                errors.append(f'  {xml_file.name}:{elem.sourceline}: durableId={val} 不是合法十六进制数')
            except lxml.etree.XMLSyntaxError:
                continue
        if errors:
            print(f'未通过：{len(errors)} 项标识约束问题：')
            for e in errors:
                print(one_line(e, 300))
        elif self.verbose:
            print('通过：paraId/durableId 均满足约束')
        return not errors

    def _repeated_style_ids(self, styles_root) -> set[str]:
        attr = f'{{{self.WORD_2006_NAMESPACE}}}styleId'
        ids = Counter((s.get(attr) for s in styles_root.iter(f'{{{self.WORD_2006_NAMESPACE}}}style')))
        return {i for i, n in ids.items() if i is not None and n > 1}

    def _original_part(self, xml_file) -> bytes | None:
        if self.original_file is None:
            return None
        name = xml_file.relative_to(self.unpacked_dir).as_posix()
        try:
            with zipfile.ZipFile(self.original_file) as zf:
                return zf.read(name)
        except (KeyError, OSError, zipfile.BadZipFile):
            return None

    def validate_style_ids(self):
        errors = []
        styles_tag = f'{{{self.WORD_2006_NAMESPACE}}}styles'
        if self.original_file is None:
            return True
        for xml_file in self.xml_files:
            try:
                root = lxml.etree.parse(str(xml_file)).getroot()
                if root.tag != styles_tag:
                    continue
                repeated = self._repeated_style_ids(root)
                original = self._original_part(xml_file) if repeated else None
                if original is not None:
                    repeated -= self._repeated_style_ids(lxml.etree.fromstring(original))
            except lxml.etree.XMLSyntaxError:
                continue
            errors.extend((f'  {xml_file.relative_to(self.unpacked_dir)}：样式标识 {style_id!r:.40} 被重复定义，Word 会静默使用最后定义；核对后清理重复定义' for style_id in sorted(repeated)))
        if errors:
            print(f'未通过：发现 {len(errors)} 个样式标识重复定义：')
            for error in errors:
                print(one_line(error, 300))
        elif self.verbose:
            print('通过：本次修改未新增重复样式标识')
        return not errors

    def validate_comment_markers(self):
        errors = []
        document_xml = None
        comments_xml = None
        for xml_file in self.xml_files:
            if xml_file.name == 'document.xml' and 'word' in str(xml_file):
                document_xml = xml_file
            elif xml_file.name == 'comments.xml':
                comments_xml = xml_file
        if not document_xml:
            if self.verbose:
                print('未找到 document.xml，已跳过批注配对检查')
            return True
        try:
            doc_root = lxml.etree.parse(str(document_xml)).getroot()
            namespaces = {'w': self.WORD_2006_NAMESPACE}
            range_starts = {elem.get(f'{{{self.WORD_2006_NAMESPACE}}}id') for elem in doc_root.xpath('.//w:commentRangeStart', namespaces=namespaces)}
            range_ends = {elem.get(f'{{{self.WORD_2006_NAMESPACE}}}id') for elem in doc_root.xpath('.//w:commentRangeEnd', namespaces=namespaces)}
            references = {elem.get(f'{{{self.WORD_2006_NAMESPACE}}}id') for elem in doc_root.xpath('.//w:commentReference', namespaces=namespaces)}
            orphaned_ends = range_ends - range_starts
            for comment_id in sorted(orphaned_ends, key=lambda x: int(x) if x and x.isdigit() else 0):
                errors.append(f'  document.xml: commentRangeEnd id="{comment_id}" 没有对应的 commentRangeStart')
            orphaned_starts = range_starts - range_ends
            for comment_id in sorted(orphaned_starts, key=lambda x: int(x) if x and x.isdigit() else 0):
                errors.append(f'  document.xml: commentRangeStart id="{comment_id}" 没有对应的 commentRangeEnd')
            comment_ids = set()
            if comments_xml and comments_xml.exists():
                comments_root = lxml.etree.parse(str(comments_xml)).getroot()
                comment_ids = {elem.get(f'{{{self.WORD_2006_NAMESPACE}}}id') for elem in comments_root.xpath('.//w:comment', namespaces=namespaces)}
                marker_ids = range_starts | range_ends | references
                invalid_refs = marker_ids - comment_ids
                for comment_id in sorted(invalid_refs, key=lambda x: int(x) if x and x.isdigit() else 0):
                    if comment_id:
                        errors.append(f'  document.xml: marker id="{comment_id}" 引用了不存在的批注')
        except (lxml.etree.XMLSyntaxError, Exception) as e:
            errors.append(f'  XML 解析失败：{e}')
        if errors:
            print(f'未通过：{len(errors)} 项批注标记问题：')
            for error in errors:
                print(diagnostic_zh(error))
            return False
        else:
            if self.verbose:
                print('通过：批注标记均正确配对')
            return True

    def repair(self) -> int:
        repairs = super().repair()
        repairs += self.repair_durableId()
        return repairs

    def repair_durableId(self) -> int:
        DURABLE_ID_ATTRS = ('w16cid:durableId', 'w16cex:durableId')
        repairs = 0
        renames: dict = {}
        for xml_file in self.xml_files:
            try:
                content = xml_file.read_text(encoding='utf-8')
                dom = defusedxml.minidom.parseString(content)
                is_numbering = dom.documentElement.localName == 'numbering'
                base = 10 if is_numbering else 16
                pending = []
                seen_in_file = set()
                modified = False
                for elem in dom.getElementsByTagName('*'):
                    for attr_name in DURABLE_ID_ATTRS:
                        if not elem.hasAttribute(attr_name):
                            continue
                        durable_id = elem.getAttribute(attr_name)
                        try:
                            key = self._parse_id_value(durable_id, base=base)
                            needs_repair = key >= 2147483647
                        except ValueError:
                            key = durable_id
                            needs_repair = True
                        if needs_repair:
                            if key in seen_in_file:
                                value = random.randint(1, 2147483646)
                            else:
                                seen_in_file.add(key)
                                if key not in renames:
                                    renames[key] = random.randint(1, 2147483646)
                                value = renames[key]
                            new_id = str(value) if is_numbering else f'{value:08X}'
                            elem.setAttribute(attr_name, new_id)
                            pending.append(f'  已修复：{xml_file.name}: durableId {durable_id} → {new_id}')
                            modified = True
                if modified:
                    xml_file.write_bytes(dom.toxml(encoding='UTF-8'))
                    for message in pending:
                        print(message)
                    repairs += len(pending)
            except Exception:
                pass
        return repairs
if __name__ == '__main__':
    raise RuntimeError('此模块须由 validate.py 调用，不直接执行。')
