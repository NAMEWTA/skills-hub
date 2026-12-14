"""Office 文档的共用结构校验：XML、命名空间、标识、关系、内容类型与 XSD。
有原件时比较新增模式错误；不把既有错误静默解释成文件完全合规。"""
from helpers import diagnostic_zh
import os
import re
from pathlib import Path
import defusedxml.minidom
from functools import lru_cache
import lxml.etree
from helpers import names_another_root, safe_extract

@lru_cache(maxsize=None)
def _load_schema(schema_path: str):
    with open(schema_path, 'rb') as xsd_file:
        xsd_doc = lxml.etree.parse(xsd_file, parser=lxml.etree.XMLParser(), base_url=schema_path)
    return lxml.etree.XMLSchema(xsd_doc)

class BaseSchemaValidator:
    IGNORED_VALIDATION_ERRORS = ['hyphenationZone', 'purl.org/dc/terms']
    UNIQUE_ID_REQUIREMENTS = {'comment': ('id', 'file'), 'commentrangestart': ('id', 'file'), 'commentrangeend': ('id', 'file'), 'bookmarkstart': ('id', 'file'), 'bookmarkend': ('id', 'file'), 'sldid': ('id', 'file'), 'sldmasterid': ('id', 'global'), 'sldlayoutid': ('id', 'global'), 'cm': ('authorid', 'file'), 'sheet': ('sheetid', 'file'), 'definedname': ('id', 'file'), 'cxnsp': ('id', 'file'), 'sp': ('id', 'file'), 'pic': ('id', 'file'), 'grpsp': ('id', 'file')}
    EXCLUDED_ID_CONTAINERS = {'sectionlst'}
    ELEMENT_RELATIONSHIP_TYPES = {}
    SCHEMA_MAPPINGS = {'word': 'ISO-IEC29500-4_2016/wml.xsd', 'ppt': 'ISO-IEC29500-4_2016/pml.xsd', 'xl': 'ISO-IEC29500-4_2016/sml.xsd', '[Content_Types].xml': 'ecma/fouth-edition/opc-contentTypes.xsd', 'app.xml': 'ISO-IEC29500-4_2016/shared-documentPropertiesExtended.xsd', 'core.xml': 'ecma/fouth-edition/opc-coreProperties.xsd', 'custom.xml': 'ISO-IEC29500-4_2016/shared-documentPropertiesCustom.xsd', '.rels': 'ecma/fouth-edition/opc-relationships.xsd', 'people.xml': 'microsoft/wml-2012.xsd', 'commentsIds.xml': 'microsoft/wml-cid-2016.xsd', 'commentsExtensible.xml': 'microsoft/wml-cex-2018.xsd', 'commentsExtended.xml': 'microsoft/wml-2012.xsd', 'chart': 'ISO-IEC29500-4_2016/dml-chart.xsd', 'theme': 'ISO-IEC29500-4_2016/dml-main.xsd', 'drawing': 'ISO-IEC29500-4_2016/dml-main.xsd'}
    MC_NAMESPACE = 'http://schemas.openxmlformats.org/markup-compatibility/2006'
    XML_NAMESPACE = 'http://www.w3.org/XML/1998/namespace'
    PACKAGE_RELATIONSHIPS_NAMESPACE = 'http://schemas.openxmlformats.org/package/2006/relationships'
    OFFICE_RELATIONSHIPS_NAMESPACE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
    CONTENT_TYPES_NAMESPACE = 'http://schemas.openxmlformats.org/package/2006/content-types'
    MAIN_CONTENT_FOLDERS = {'word', 'ppt', 'xl'}
    OOXML_NAMESPACES = {'http://schemas.openxmlformats.org/officeDocument/2006/math', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'http://schemas.openxmlformats.org/schemaLibrary/2006/main', 'http://schemas.openxmlformats.org/drawingml/2006/main', 'http://schemas.openxmlformats.org/drawingml/2006/chart', 'http://schemas.openxmlformats.org/drawingml/2006/chartDrawing', 'http://schemas.openxmlformats.org/drawingml/2006/diagram', 'http://schemas.openxmlformats.org/drawingml/2006/picture', 'http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing', 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing', 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', 'http://schemas.openxmlformats.org/presentationml/2006/main', 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', 'http://schemas.openxmlformats.org/officeDocument/2006/sharedTypes', 'http://www.w3.org/XML/1998/namespace'}

    def __init__(self, unpacked_dir, original_file=None, verbose=False):
        self.unpacked_dir = Path(unpacked_dir).resolve()
        self.original_file = Path(original_file) if original_file else None
        self.verbose = verbose
        self.schemas_dir = Path(__file__).parent.parent / 'schemas'
        patterns = ['*.xml', '*.rels']
        self.xml_files = [f for pattern in patterns for f in self.unpacked_dir.rglob(pattern)]
        if not self.xml_files:
            print(f'提示：目录中未发现 XML 文件：{self.unpacked_dir}')

    def validate(self):
        raise NotImplementedError('子类必须实现 validate 方法')

    def repair(self) -> int:
        return self.repair_whitespace_preservation()

    def repair_whitespace_preservation(self) -> int:
        repairs = 0
        for xml_file in self.xml_files:
            try:
                content = xml_file.read_text(encoding='utf-8')
                dom = defusedxml.minidom.parseString(content)
                pending = []
                for elem in dom.getElementsByTagName('*'):
                    local_name = elem.tagName.rsplit(':', 1)[-1]
                    if local_name in ('t', 'delText', 'instrText', 'delInstrText'):
                        text = ''.join((child.data for child in elem.childNodes if child.nodeType in (child.TEXT_NODE, child.CDATA_SECTION_NODE)))
                        ws = (' ', '\t', '\n', '\r')
                        if text and (text.startswith(ws) or text.endswith(ws)):
                            if elem.getAttribute('xml:space') != 'preserve':
                                elem.setAttribute('xml:space', 'preserve')
                                text_preview = repr(text[:30]) + '...' if len(text) > 30 else repr(text)
                                pending.append(f"  已修复：{xml_file.name}：已添加 xml:space='preserve' 到 {elem.tagName}: {text_preview}")
                if pending:
                    xml_file.write_bytes(dom.toxml(encoding='UTF-8'))
                    for message in pending:
                        print(message)
                    repairs += len(pending)
            except Exception:
                pass
        return repairs

    def validate_xml(self):
        errors = []
        for xml_file in self.xml_files:
            try:
                lxml.etree.parse(str(xml_file))
            except lxml.etree.XMLSyntaxError as e:
                errors.append(f'  {xml_file.relative_to(self.unpacked_dir)}：行 {e.lineno}: {e.msg}')
            except Exception as e:
                errors.append(f'  {xml_file.relative_to(self.unpacked_dir)}：检查异常：{str(e)}')
        if errors:
            print(f'未通过：发现 {len(errors)} 项 XML 问题：')
            for error in errors:
                print(diagnostic_zh(error))
            return False
        else:
            if self.verbose:
                print('通过：所有 XML 文件均可解析')
            return True

    def validate_namespaces(self):
        errors = []
        for xml_file in self.xml_files:
            try:
                root = lxml.etree.parse(str(xml_file)).getroot()
                declared = set(root.nsmap.keys()) - {None}
                for attr_val in [v for k, v in root.attrib.items() if k.endswith('Ignorable')]:
                    undeclared = set(attr_val.split()) - declared
                    errors.extend((f"  {xml_file.relative_to(self.unpacked_dir)}：命名空间 '{ns}' 在 Ignorable 中出现，但未声明命名空间" for ns in undeclared))
            except lxml.etree.XMLSyntaxError:
                continue
        if errors:
            print(f'未通过：{len(errors)} 项命名空间问题：')
            for error in errors:
                print(diagnostic_zh(error))
            return False
        if self.verbose:
            print('通过：命名空间前缀均已声明')
        return True

    def validate_unique_ids(self):
        errors = []
        global_ids = {}
        for xml_file in self.xml_files:
            try:
                root = lxml.etree.parse(str(xml_file)).getroot()
                file_ids = {}
                mc_elements = root.xpath('.//mc:AlternateContent', namespaces={'mc': self.MC_NAMESPACE})
                for elem in mc_elements:
                    elem.getparent().remove(elem)
                for elem in root.iter():
                    if not hasattr(elem, 'tag') or callable(elem.tag):
                        continue
                    tag = elem.tag.split('}')[-1].lower() if '}' in elem.tag else elem.tag.lower()
                    if tag in self.UNIQUE_ID_REQUIREMENTS:
                        in_excluded_container = any((ancestor.tag.split('}')[-1].lower() in self.EXCLUDED_ID_CONTAINERS for ancestor in elem.iterancestors()))
                        if in_excluded_container:
                            continue
                        attr_name, scope = self.UNIQUE_ID_REQUIREMENTS[tag]
                        id_value = None
                        for attr, value in elem.attrib.items():
                            attr_local = attr.split('}')[-1].lower() if '}' in attr else attr.lower()
                            if attr_local == attr_name:
                                id_value = value
                                break
                        if id_value is not None:
                            if scope == 'global':
                                if id_value in global_ids:
                                    prev_file, prev_line, prev_tag = global_ids[id_value]
                                    errors.append(f"  {xml_file.relative_to(self.unpacked_dir)}：行 {elem.sourceline}：全局标识 '{id_value}' 位于 <{tag}> 已被使用，位置 {prev_file}，行号 {prev_line} 位于 <{prev_tag}>")
                                else:
                                    global_ids[id_value] = (xml_file.relative_to(self.unpacked_dir), elem.sourceline, tag)
                            elif scope == 'file':
                                key = (tag, attr_name)
                                if key not in file_ids:
                                    file_ids[key] = {}
                                if id_value in file_ids[key]:
                                    prev_line = file_ids[key][id_value]
                                    errors.append(f"  {xml_file.relative_to(self.unpacked_dir)}：行 {elem.sourceline}：重复 {attr_name}='{id_value}' 位于 <{tag}>（首次出现于行 {prev_line})")
                                else:
                                    file_ids[key][id_value] = elem.sourceline
            except (lxml.etree.XMLSyntaxError, Exception) as e:
                errors.append(f'  {xml_file.relative_to(self.unpacked_dir)}: 错误：{e}')
        if errors:
            print(f'未通过：发现 {len(errors)} 项标识唯一性问题：')
            for error in errors:
                print(diagnostic_zh(error))
            return False
        else:
            if self.verbose:
                print('通过：要求唯一的标识均无重复')
            return True

    def validate_file_references(self):
        errors = []
        rels_files = list(self.unpacked_dir.rglob('*.rels'))
        if not rels_files:
            if self.verbose:
                print('通过：没有需要检查的 .rels 文件')
            return True
        all_files = []
        for file_path in self.unpacked_dir.rglob('*'):
            if file_path.is_file() and file_path.name != '[Content_Types].xml' and (not file_path.name.endswith('.rels')):
                all_files.append(file_path.resolve())
        all_referenced_files = set()
        if self.verbose:
            print(f'发现 {len(rels_files)} 个 .rels 文件与 {len(all_files)} 个目标文件')
        for rels_file in rels_files:
            try:
                rels_root = lxml.etree.parse(str(rels_file)).getroot()
                rels_dir = rels_file.parent
                referenced_files = set()
                broken_refs = []
                for rel in rels_root.findall('.//ns:Relationship', namespaces={'ns': self.PACKAGE_RELATIONSHIPS_NAMESPACE}):
                    target = rel.get('Target')
                    if rel.get('TargetMode') == 'External':
                        continue
                    if target and (not target.startswith(('http', 'mailto:'))):
                        if names_another_root(target.lstrip('/')):
                            broken_refs.append((target, rel.sourceline))
                            continue
                        if target.startswith('/'):
                            target_path = self.unpacked_dir / target.lstrip('/')
                        elif rels_file.name == '.rels':
                            target_path = self.unpacked_dir / target
                        else:
                            base_dir = rels_dir.parent
                            target_path = base_dir / target
                        target_path = Path(os.path.normpath(target_path))
                        if not target_path.is_relative_to(self.unpacked_dir):
                            broken_refs.append((target, rel.sourceline))
                            continue
                        try:
                            target_path = target_path.resolve()
                            if target_path.is_relative_to(self.unpacked_dir) and target_path.exists() and target_path.is_file():
                                referenced_files.add(target_path)
                                all_referenced_files.add(target_path)
                            else:
                                broken_refs.append((target, rel.sourceline))
                        except (OSError, ValueError):
                            broken_refs.append((target, rel.sourceline))
                if broken_refs:
                    rel_path = rels_file.relative_to(self.unpacked_dir)
                    for broken_ref, line_num in broken_refs:
                        errors.append(f'  {rel_path}：行 {line_num}：引用目标缺失：{broken_ref}')
            except Exception as e:
                rel_path = rels_file.relative_to(self.unpacked_dir)
                errors.append(f'  解析失败：{rel_path}: {e}')
        unreferenced_files = set(all_files) - all_referenced_files
        if unreferenced_files:
            for unref_file in sorted(unreferenced_files):
                unref_rel_path = unref_file.relative_to(self.unpacked_dir)
                errors.append(f'  未被引用的文件：{unref_rel_path}')
        if errors:
            print(f'未通过：发现 {len(errors)} 项关系检查问题：')
            for error in errors:
                print(diagnostic_zh(error))
            print('这些关系问题可能导致文档被判为损坏。' + '须修复失效引用，' + '并为未引用部件补齐关系，或按明确方案移除。')
            return False
        else:
            if self.verbose:
                print('通过：引用目标有效，所有需引用部件均有关系')
            return True

    def validate_all_relationship_ids(self):
        import lxml.etree
        errors = []
        for xml_file in self.xml_files:
            if xml_file.suffix == '.rels':
                continue
            rels_dir = xml_file.parent / '_rels'
            rels_file = rels_dir / f'{xml_file.name}.rels'
            if not rels_file.exists():
                continue
            try:
                rels_root = lxml.etree.parse(str(rels_file)).getroot()
                rid_to_type = {}
                for rel in rels_root.findall(f'.//{{{self.PACKAGE_RELATIONSHIPS_NAMESPACE}}}Relationship'):
                    rid = rel.get('Id')
                    rel_type = rel.get('Type', '')
                    if rid:
                        if rid in rid_to_type:
                            rels_rel_path = rels_file.relative_to(self.unpacked_dir)
                            errors.append(f"  {rels_rel_path}：行 {rel.sourceline}：重复关系标识 '{rid}'（标识须唯一）")
                        type_name = rel_type.split('/')[-1] if '/' in rel_type else rel_type
                        rid_to_type[rid] = type_name
                xml_root = lxml.etree.parse(str(xml_file)).getroot()
                r_ns = self.OFFICE_RELATIONSHIPS_NAMESPACE
                rid_attrs_to_check = ['id', 'embed', 'link']
                for elem in xml_root.iter():
                    if not hasattr(elem, 'tag') or callable(elem.tag):
                        continue
                    for attr_name in rid_attrs_to_check:
                        rid_attr = elem.get(f'{{{r_ns}}}{attr_name}')
                        if not rid_attr:
                            continue
                        xml_rel_path = xml_file.relative_to(self.unpacked_dir)
                        elem_name = elem.tag.split('}')[-1] if '}' in elem.tag else elem.tag
                        if rid_attr not in rid_to_type:
                            errors.append(f"  {xml_rel_path}：行 {elem.sourceline}: <{elem_name}> r:{attr_name} 引用了不存在的关系 '{rid_attr}'（有效标识：{', '.join(sorted(rid_to_type.keys())[:5])}{('...' if len(rid_to_type) > 5 else '')})")
                        elif attr_name == 'id' and self.ELEMENT_RELATIONSHIP_TYPES:
                            expected_type = self._get_expected_relationship_type(elem_name)
                            if expected_type:
                                actual_type = rid_to_type[rid_attr]
                                if expected_type not in actual_type.lower():
                                    errors.append(f"  {xml_rel_path}：行 {elem.sourceline}: <{elem_name}> 引用 '{rid_attr}'，实际指向 '{actual_type}'，但应指向 '{expected_type}' 类型的关系")
            except Exception as e:
                xml_rel_path = xml_file.relative_to(self.unpacked_dir)
                errors.append(f'  处理失败：{xml_rel_path}: {e}')
        if errors:
            print(f'未通过：发现 {len(errors)} 项关系标识引用错误：')
            for error in errors:
                print(diagnostic_zh(error))
            print('\n关系标识不匹配可能导致文档被判为损坏。')
            return False
        else:
            if self.verbose:
                print('通过：关系标识引用均有效')
            return True

    def _get_expected_relationship_type(self, element_name):
        elem_lower = element_name.lower()
        if elem_lower in self.ELEMENT_RELATIONSHIP_TYPES:
            return self.ELEMENT_RELATIONSHIP_TYPES[elem_lower]
        if elem_lower.endswith('id') and len(elem_lower) > 2:
            prefix = elem_lower[:-2]
            if prefix.endswith('master'):
                return prefix.lower()
            elif prefix.endswith('layout'):
                return prefix.lower()
            else:
                if prefix == 'sld':
                    return 'slide'
                return prefix.lower()
        if elem_lower.endswith('reference') and len(elem_lower) > 9:
            prefix = elem_lower[:-9]
            return prefix.lower()
        return None

    def validate_content_types(self):
        errors = []
        content_types_file = self.unpacked_dir / '[Content_Types].xml'
        if not content_types_file.exists():
            print('未通过：缺少 [Content_Types].xml')
            return False
        try:
            root = lxml.etree.parse(str(content_types_file)).getroot()
            declared_parts = set()
            declared_extensions = set()
            for override in root.findall(f'.//{{{self.CONTENT_TYPES_NAMESPACE}}}Override'):
                part_name = override.get('PartName')
                if part_name is not None:
                    declared_parts.add(part_name.lstrip('/'))
            for default in root.findall(f'.//{{{self.CONTENT_TYPES_NAMESPACE}}}Default'):
                extension = default.get('Extension')
                if extension is not None:
                    declared_extensions.add(extension.lower())
            declarable_roots = {'sld', 'sldLayout', 'sldMaster', 'presentation', 'document', 'workbook', 'worksheet', 'theme'}
            media_extensions = {'png': 'image/png', 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'gif': 'image/gif', 'bmp': 'image/bmp', 'tiff': 'image/tiff', 'wmf': 'image/x-wmf', 'emf': 'image/x-emf'}
            all_files = list(self.unpacked_dir.rglob('*'))
            all_files = [f for f in all_files if f.is_file()]
            for xml_file in self.xml_files:
                path_str = str(xml_file.relative_to(self.unpacked_dir)).replace('\\', '/')
                if any((skip in path_str for skip in ['.rels', '[Content_Types]', 'docProps/', '_rels/'])):
                    continue
                try:
                    root_tag = lxml.etree.parse(str(xml_file)).getroot().tag
                    root_name = root_tag.split('}')[-1] if '}' in root_tag else root_tag
                    if root_name in declarable_roots and path_str not in declared_parts:
                        errors.append(f'  {path_str}：文件根节点 <{root_name}> 尚未在 [Content_Types].xml 声明')
                except Exception:
                    continue
            for file_path in all_files:
                if file_path.suffix.lower() in {'.xml', '.rels'}:
                    continue
                if file_path.name == '[Content_Types].xml':
                    continue
                if '_rels' in file_path.parts or 'docProps' in file_path.parts:
                    continue
                extension = file_path.suffix.lstrip('.').lower()
                if extension and extension not in declared_extensions:
                    if extension in media_extensions:
                        relative_path = file_path.relative_to(self.unpacked_dir)
                        errors.append(f'''  {relative_path}：文件扩展名 '{extension}' 尚未在 [Content_Types].xml 声明，需按实际类型添加：<Default Extension="{extension}" ContentType="{media_extensions[extension]}"/>''')
        except Exception as e:
            errors.append(f'  [Content_Types].xml 解析失败：{e}')
        if errors:
            print(f'未通过：发现 {len(errors)} 项内容类型声明问题：')
            for error in errors:
                print(diagnostic_zh(error))
            return False
        else:
            if self.verbose:
                print('通过：全部内容部件均已在 [Content_Types].xml 声明')
            return True

    def validate_file_against_xsd(self, xml_file, verbose=False):
        xml_file = Path(xml_file).resolve()
        unpacked_dir = self.unpacked_dir.resolve()
        is_valid, current_errors = self._validate_single_file_xsd(xml_file, unpacked_dir)
        if is_valid is None:
            return (None, set())
        elif is_valid:
            return (True, set())
        original_errors = self._get_original_file_errors(xml_file)
        assert current_errors is not None
        new_errors = current_errors - original_errors
        new_errors = {e for e in new_errors if not any((pattern in e for pattern in self.IGNORED_VALIDATION_ERRORS))}
        if new_errors:
            if verbose:
                relative_path = xml_file.relative_to(unpacked_dir)
                print(f'未通过：{relative_path}: {len(new_errors)} 项新增错误')
                for error in list(new_errors)[:3]:
                    truncated = error[:250] + '...' if len(error) > 250 else error
                    print(diagnostic_zh(f'  - {truncated}'))
            return (False, new_errors)
        else:
            if verbose:
                print(f'通过：没有新增错误；原件问题数量为 {len(current_errors)} 项错误')
            return (True, set())

    def validate_against_xsd(self):
        new_errors = []
        original_error_count = 0
        valid_count = 0
        skipped_count = 0
        for xml_file in self.xml_files:
            relative_path = str(xml_file.relative_to(self.unpacked_dir))
            is_valid, new_file_errors = self.validate_file_against_xsd(xml_file, verbose=False)
            if is_valid is None:
                skipped_count += 1
                continue
            elif is_valid and (not new_file_errors):
                valid_count += 1
                continue
            elif is_valid:
                original_error_count += 1
                valid_count += 1
                continue
            new_errors.append(f'  {relative_path}: {len(new_file_errors)} 项新增错误')
            for error in list(new_file_errors)[:3]:
                new_errors.append(f'    - {error[:250]}...' if len(error) > 250 else f'    - {error}')
        if self.verbose:
            print(f'已检查 {len(self.xml_files)} 个文件：')
            print(f'  - 有效：{valid_count}')
            print(f'  - 已跳过（没有模式）：{skipped_count}')
            if original_error_count:
                print(f'  - 仅原有错误（比较时忽略）：{original_error_count}')
            print(f"  - 存在新增错误：{len(new_errors) > 0 and len([e for e in new_errors if not e.startswith('    ')]) or 0}")
        if new_errors:
            print('\n未通过：发现新增模式错误：')
            for error in new_errors:
                print(diagnostic_zh(error))
            return False
        else:
            if self.verbose:
                print('\n通过：未发现新增 XSD 模式错误')
            return True

    def _get_schema_path(self, xml_file):
        if xml_file.name in self.SCHEMA_MAPPINGS:
            return self.schemas_dir / self.SCHEMA_MAPPINGS[xml_file.name]
        if xml_file.suffix == '.rels':
            return self.schemas_dir / self.SCHEMA_MAPPINGS['.rels']
        if 'charts/' in str(xml_file) and xml_file.name.startswith('chart'):
            return self.schemas_dir / self.SCHEMA_MAPPINGS['chart']
        if 'theme/' in str(xml_file) and xml_file.name.startswith('theme'):
            return self.schemas_dir / self.SCHEMA_MAPPINGS['theme']
        if xml_file.parent.name in self.MAIN_CONTENT_FOLDERS:
            return self.schemas_dir / self.SCHEMA_MAPPINGS[xml_file.parent.name]
        return None

    def _clean_ignorable_namespaces(self, xml_doc):
        xml_string = lxml.etree.tostring(xml_doc, encoding='unicode')
        xml_copy = lxml.etree.fromstring(xml_string)
        for elem in xml_copy.iter():
            attrs_to_remove = []
            for attr in elem.attrib:
                if '{' in attr:
                    ns = attr.split('}')[0][1:]
                    if ns not in self.OOXML_NAMESPACES:
                        attrs_to_remove.append(attr)
            for attr in attrs_to_remove:
                del elem.attrib[attr]
        self._remove_ignorable_elements(xml_copy)
        return lxml.etree.ElementTree(xml_copy)

    def _remove_ignorable_elements(self, root):
        elements_to_remove = []
        for elem in list(root):
            if not hasattr(elem, 'tag') or callable(elem.tag):
                continue
            tag_str = str(elem.tag)
            if tag_str.startswith('{'):
                ns = tag_str.split('}')[0][1:]
                if ns not in self.OOXML_NAMESPACES:
                    elements_to_remove.append(elem)
                    continue
            self._remove_ignorable_elements(elem)
        for elem in elements_to_remove:
            root.remove(elem)

    def _preprocess_for_mc_ignorable(self, xml_doc):
        root = xml_doc.getroot()
        if f'{{{self.MC_NAMESPACE}}}Ignorable' in root.attrib:
            del root.attrib[f'{{{self.MC_NAMESPACE}}}Ignorable']
        return xml_doc

    def _preprocess_for_schema(self, xml_doc, relative_path):
        return xml_doc

    def _validate_single_file_xsd(self, xml_file, base_path, schema_path=None):
        schema_path = schema_path or self._get_schema_path(xml_file)
        if not schema_path:
            return (None, None)
        try:
            schema = _load_schema(str(schema_path))
            xml_doc = lxml.etree.parse(str(xml_file))
            xml_doc, _ = self._remove_template_tags_from_text_nodes(xml_doc)
            xml_doc = self._preprocess_for_mc_ignorable(xml_doc)
            relative_path = xml_file.relative_to(base_path)
            if relative_path.parts and relative_path.parts[0] in self.MAIN_CONTENT_FOLDERS:
                xml_doc = self._clean_ignorable_namespaces(xml_doc)
            xml_doc = self._preprocess_for_schema(xml_doc, relative_path)
            if schema.validate(xml_doc):
                return (True, set())
            else:
                errors = set()
                for error in schema.error_log:
                    errors.add(error.message)
                return (False, errors)
        except Exception as e:
            return (False, {str(e)})

    def _get_original_file_errors(self, xml_file, schema_path=None):
        if self.original_file is None:
            return set()
        import tempfile
        import zipfile
        xml_file = Path(xml_file).resolve()
        unpacked_dir = self.unpacked_dir.resolve()
        relative_path = xml_file.relative_to(unpacked_dir)
        with tempfile.TemporaryDirectory() as temp_dir:
            temp_path = Path(temp_dir)
            try:
                with zipfile.ZipFile(self.original_file, 'r') as zip_ref:
                    safe_extract(zip_ref, temp_path)
            except (zipfile.BadZipFile, ValueError, OSError):
                return set()
            original_xml_file = temp_path / relative_path
            if not original_xml_file.exists():
                return set()
            is_valid, errors = self._validate_single_file_xsd(original_xml_file, temp_path, schema_path=schema_path)
            return errors if errors else set()

    def _remove_template_tags_from_text_nodes(self, xml_doc):
        warnings = []
        template_pattern = re.compile('\\{\\{[^}]*\\}\\}')
        xml_string = lxml.etree.tostring(xml_doc, encoding='unicode')
        xml_copy = lxml.etree.fromstring(xml_string)

        def process_text_content(text, content_type):
            if not text:
                return text
            matches = list(template_pattern.finditer(text))
            if matches:
                for match in matches:
                    warnings.append(f'发现模板标记：{content_type}: {match.group()}')
                return template_pattern.sub('', text)
            return text
        for elem in xml_copy.iter():
            if not hasattr(elem, 'tag') or callable(elem.tag):
                continue
            tag_str = str(elem.tag)
            if tag_str.endswith('}t') or tag_str == 't':
                continue
            elem.text = process_text_content(elem.text, '文本内容')
            elem.tail = process_text_content(elem.tail, '尾随文本')
        return (lxml.etree.ElementTree(xml_copy), warnings)
if __name__ == '__main__':
    raise RuntimeError('此模块须由 validate.py 调用，不直接执行。')
