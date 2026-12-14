"""检查 PowerPoint 的模式、母版主题、图表、幻灯片、布局与备注关联。"""
from helpers import diagnostic_zh
import re
from pathlib import Path
from helpers import opc_target, rels_source_part, safe_extract
from .base import BaseSchemaValidator

class PPTXSchemaValidator(BaseSchemaValidator):
    PRESENTATIONML_NAMESPACE = 'http://schemas.openxmlformats.org/presentationml/2006/main'
    ELEMENT_RELATIONSHIP_TYPES = {'sldid': 'slide', 'sldmasterid': 'slidemaster', 'notesmasterid': 'notesmaster', 'sldlayoutid': 'slidelayout', 'themeid': 'theme', 'tablestyleid': 'tablestyles'}

    def validate(self):
        if not self.validate_xml():
            return False
        all_valid = True
        if not self.validate_namespaces():
            all_valid = False
        if not self.validate_unique_ids():
            all_valid = False
        if not self.validate_uuid_ids():
            all_valid = False
        if not self.validate_file_references():
            all_valid = False
        if not self.validate_slide_layout_ids():
            all_valid = False
        if not self.validate_content_types():
            all_valid = False
        if not self.validate_against_xsd():
            all_valid = False
        if not self.validate_notes_slide_references():
            all_valid = False
        if not self.validate_all_relationship_ids():
            all_valid = False
        if not self.validate_no_duplicate_slide_layouts():
            all_valid = False
        if not self.validate_master_theme_uniqueness():
            all_valid = False
        if not self.validate_tags():
            all_valid = False
        if not self.validate_charts():
            all_valid = False
        if not self.validate_slides():
            all_valid = False
        return all_valid

    def _package_map(self) -> dict:
        wanted = []
        wanted += list(self.unpacked_dir.glob('[[]Content_Types[]].xml'))
        wanted += list(self.unpacked_dir.glob('ppt/presentation.xml'))
        wanted += list(self.unpacked_dir.glob('ppt/theme/*.xml'))
        wanted += list(self.unpacked_dir.glob('ppt/theme/_rels/*.rels'))
        wanted += list(self.unpacked_dir.glob('ppt/charts/chart*.xml'))
        for group in ('slideMasters', 'notesMasters', 'handoutMasters'):
            wanted += list(self.unpacked_dir.glob(f'ppt/{group}/*.xml'))
            wanted += list(self.unpacked_dir.glob(f'ppt/{group}/_rels/*.rels'))
        return {p.relative_to(self.unpacked_dir).as_posix(): p.read_bytes() for p in wanted if p.is_file()}

    @staticmethod
    def _print_line(text: str, limit: int) -> None:
        from helpers import one_line
        print(diagnostic_zh(one_line(text, limit)))

    def _listed_slides(self) -> set[str] | None:
        import lxml.etree
        from helpers import SLIDE_REL_TYPE
        r_id = f'{{{self.OFFICE_RELATIONSHIPS_NAMESPACE}}}id'
        try:
            pres = lxml.etree.parse(str(self.unpacked_dir / 'ppt' / 'presentation.xml'))
            rels = lxml.etree.parse(str(self.unpacked_dir / 'ppt' / '_rels' / 'presentation.xml.rels'))
            listed = {e.get(r_id) for e in pres.iter(f'{{{self.PRESENTATIONML_NAMESPACE}}}sldId')}
            return {opc_target(rel.get('Target', ''), 'ppt/presentation.xml', rel.get('TargetMode', '')) for rel in rels.getroot() if rel.get('Id') in listed and rel.get('Type') == SLIDE_REL_TYPE}
        except (OSError, ValueError, lxml.etree.XMLSyntaxError):
            return None

    def validate_master_theme_uniqueness(self):
        from helpers.pptx_theme import _NOTES_MASTERS, live_shared_master_themes
        shared = live_shared_master_themes(self._package_map())
        if shared:
            print(f'未通过：发现 {len(shared)} 个母版共享主题部件：')
            for message in shared:
                self._print_line(f'  {message}', 300)
            if any((m.startswith(_NOTES_MASTERS) for m in shared)):
                print('  修复：在 ppt/presentation.xml 中，将 <p:notesMasterIdLst> 移到 <p:sldIdLst> 之后紧邻的位置。')
            else:
                print('  修复：为每个母版设置独立主题部件。')
            return False
        if self.verbose:
            print('通过：未发现导致 PowerPoint 拒绝打开的母版主题共享方式')
        return True

    def validate_tags(self):
        from collections import Counter
        import lxml.etree
        ns = {'p': self.PRESENTATIONML_NAMESPACE, 'mc': self.MC_NAMESPACE}
        r_id = f'{{{self.OFFICE_RELATIONSHIPS_NAMESPACE}}}id'
        errors = []
        owners: dict[str, list[str]] = {}
        listed = self._listed_slides()
        for slide in sorted(self.unpacked_dir.glob('ppt/slides/*.xml')):
            relative = slide.relative_to(self.unpacked_dir).as_posix()
            if listed is not None and relative not in listed:
                continue
            try:
                root = lxml.etree.parse(str(slide)).getroot()
                named = [t.get(r_id) for t in root.xpath('.//p:tags[not(ancestor::mc:Fallback) and not(ancestor::mc:Choice[preceding-sibling::mc:Choice])]', namespaces=ns)]
                rels_file = slide.parent / '_rels' / f'{slide.name}.rels'
                targets = {rel.get('Id'): opc_target(rel.get('Target', ''), relative, rel.get('TargetMode', '')) for rel in lxml.etree.parse(str(rels_file)).getroot() if rel.get('Type', '').endswith('/relationships/tags')} if rels_file.is_file() else {}
            except (lxml.etree.XMLSyntaxError, ValueError):
                continue
            for rid, count in sorted(Counter((r for r in named if r)).items()):
                if count > 1:
                    errors.append(f'  {relative[:80]}: {count} 个 <p:tags> 元素共用标签关系 {rid!r:.20}。修复：复制形状时保留了 <p:custDataLst>；从副本移除此节点，或为副本创建独立标签部件与关系')
                if targets.get(rid):
                    owners.setdefault(targets[rid], []).append(relative)
        for part, slides in sorted(owners.items()):
            if len(slides) > 1:
                named_from = sorted(set(slides))
                more = f' 和 {len(named_from) - 3} 个其他项目' if len(named_from) > 3 else ''
                errors.append(f"  {part[:80]}: {len(slides)} 个标签关系指向此部件，来源 {', '.join((s[:60] for s in named_from[:3]))}{more}。修复：复制部件并换名，在 [Content_Types].xml 添加 Override，为各关系分配独立副本；add_slide.py 复制幻灯片时已处理此情形")
        if errors:
            print(f'未通过：发现 {len(errors)} 个标签部件有多个所有者，PowerPoint 可能提示修复：')
            for error in errors:
                self._print_line(error, 700)
            return False
        if self.verbose:
            print('通过：每个标签部件只有一个所有者')
        return True

    def validate_charts(self):
        from helpers.pptx_chart import find_chart_problems
        problems = find_chart_problems(self._package_map())
        if problems:
            print(f'未通过：发现 {len(problems)} 项 PowerPoint 图表问题：')
            for message in problems:
                self._print_line(f'  {message}', 600)
            return False
        if self.verbose:
            print('通过：图表满足已检查的 PowerPoint 约束')
        return True

    def _original_slide_defects(self, schema) -> set[str]:
        import tempfile
        import zipfile
        from helpers.pptx_slide import SLIDE_PART_RE, fatal_slide_errors
        if self.original_file is None:
            return set()
        found: set[str] = set()
        with tempfile.TemporaryDirectory() as temp_dir:
            temp_path = Path(temp_dir)
            try:
                with zipfile.ZipFile(self.original_file, 'r') as zf:
                    safe_extract(zf, temp_path)
            except (zipfile.BadZipFile, ValueError, OSError):
                return set()
            for part in sorted(temp_path.rglob('*.xml')):
                relative = part.relative_to(temp_path).as_posix()
                if not SLIDE_PART_RE.fullmatch(relative):
                    continue
                ok, errors = self._validate_single_file_xsd(part.resolve(), temp_path.resolve(), schema_path=schema)
                if ok is None or ok or (not errors):
                    continue
                found |= set(fatal_slide_errors(set(errors)))
        return found

    def validate_slides(self):
        import lxml.etree
        from helpers.pptx_slide import SLIDE_PART_RE, fatal_slide_errors, is_schema_verdict, stranded_animation_targets
        schema = self.schemas_dir / self.SCHEMA_MAPPINGS['ppt']
        inherited = self._original_slide_defects(schema)
        listed = self._listed_slides()
        problems: list[str] = []
        broken: list[str] = []
        for xml_file in self.xml_files:
            relative = xml_file.relative_to(self.unpacked_dir).as_posix()
            if not SLIDE_PART_RE.fullmatch(relative):
                continue
            unlisted = relative.startswith('ppt/slides/') and listed is not None and (relative not in listed)
            try:
                root = lxml.etree.parse(str(xml_file)).getroot()
                stranded = [] if unlisted else stranded_animation_targets(root)
            except lxml.etree.XMLSyntaxError:
                stranded = []
            problems.extend((f'{relative}: {m}' for m in stranded))
            ok, errors = self._validate_single_file_xsd(xml_file.resolve(), self.unpacked_dir.resolve(), schema_path=schema)
            if ok is None or not errors:
                continue
            unreadable = [f'{relative}: {e}' for e in errors if not is_schema_verdict(e)]
            if unreadable:
                broken.extend(unreadable)
                continue
            if ok:
                continue
            for message in fatal_slide_errors(set(errors)):
                if message in inherited:
                    continue
                problems.append(f'{relative}: {message}')
        if broken:
            print(f'未通过：无法检查 {len(broken)} 个幻灯片部件：')
            for message in sorted(broken):
                self._print_line(f'  {message}', 240)
        if problems:
            print(f'未通过：发现 {len(problems)} 项 PowerPoint 幻灯片问题：')
            for message in sorted(problems):
                self._print_line(f'  {message}', 240)
        if broken or problems:
            return False
        if self.verbose:
            print('通过：未发现已知的 PowerPoint 幻灯片 XML 缺陷')
        return True

    def _get_schema_path(self, xml_file):
        if xml_file.parent.name == 'charts' and xml_file.name.startswith('chart'):
            return None
        if xml_file.parent.name == 'ppt' and xml_file.suffix == '.xml':
            import lxml.etree
            try:
                root = lxml.etree.parse(str(xml_file)).getroot()
            except (lxml.etree.XMLSyntaxError, OSError):
                root = None
            if root is not None and (lxml.etree.QName(root).namespace or '').startswith('http://schemas.microsoft.com/office/'):
                return None
        return super()._get_schema_path(xml_file)

    def _preprocess_for_schema(self, xml_doc, relative_path):
        if relative_path.as_posix() != 'ppt/presentation.xml':
            return xml_doc
        root = xml_doc.getroot()
        ns = f'{{{self.PRESENTATIONML_NAMESPACE}}}'
        notes = root.find(f'{ns}notesMasterIdLst')
        slides = root.find(f'{ns}sldIdLst')
        if notes is None or slides is None:
            return xml_doc
        children = list(root)
        if children.index(notes) < children.index(slides):
            return xml_doc
        root.remove(notes)
        root.insert(list(root).index(slides), notes)
        return xml_doc

    def validate_uuid_ids(self):
        import lxml.etree
        errors = []
        uuid_pattern = re.compile('^[\\{\\(]?[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}[\\}\\)]?$')
        for xml_file in self.xml_files:
            try:
                root = lxml.etree.parse(str(xml_file)).getroot()
                for elem in root.iter():
                    for attr, value in elem.attrib.items():
                        attr_name = attr.split('}')[-1].lower()
                        if attr_name == 'id' or attr_name.endswith('id'):
                            if self._looks_like_uuid(value):
                                if not uuid_pattern.match(value):
                                    errors.append(f"  {xml_file.relative_to(self.unpacked_dir)}：行 {elem.sourceline}: ID '{value}' 类似 UUID，但包含非法十六进制字符")
            except (lxml.etree.XMLSyntaxError, Exception) as e:
                errors.append(f'  {xml_file.relative_to(self.unpacked_dir)}: 错误：{e}')
        if errors:
            print(f'未通过：发现 {len(errors)} 项 UUID 标识问题：')
            for error in errors:
                self._print_line(error, 300)
            return False
        else:
            if self.verbose:
                print('通过：UUID 类标识的十六进制内容有效')
            return True

    def _looks_like_uuid(self, value):
        clean_value = value.strip('{}()').replace('-', '')
        return len(clean_value) == 32 and all((c.isalnum() for c in clean_value))

    def validate_slide_layout_ids(self):
        import lxml.etree
        errors = []
        slide_masters = list(self.unpacked_dir.glob('ppt/slideMasters/*.xml'))
        if not slide_masters:
            if self.verbose:
                print('没有幻灯片母版，已跳过对应检查')
            return True
        for slide_master in slide_masters:
            try:
                root = lxml.etree.parse(str(slide_master)).getroot()
                rels_file = slide_master.parent / '_rels' / f'{slide_master.name}.rels'
                if not rels_file.exists():
                    errors.append(f'  {slide_master.relative_to(self.unpacked_dir)}：缺少关系文件：{rels_file.relative_to(self.unpacked_dir)}')
                    continue
                rels_root = lxml.etree.parse(str(rels_file)).getroot()
                valid_layout_rids = set()
                for rel in rels_root.findall(f'.//{{{self.PACKAGE_RELATIONSHIPS_NAMESPACE}}}Relationship'):
                    rel_type = rel.get('Type', '')
                    if 'slideLayout' in rel_type:
                        valid_layout_rids.add(rel.get('Id'))
                for sld_layout_id in root.findall(f'.//{{{self.PRESENTATIONML_NAMESPACE}}}sldLayoutId'):
                    r_id = sld_layout_id.get(f'{{{self.OFFICE_RELATIONSHIPS_NAMESPACE}}}id')
                    layout_id = sld_layout_id.get('id')
                    if r_id and r_id not in valid_layout_rids:
                        errors.append(f"  {slide_master.relative_to(self.unpacked_dir)}：行 {sld_layout_id.sourceline}：sldLayoutId 的 id='{layout_id}' 引用 r:id='{r_id}' 未出现在幻灯片版式关系中")
            except (lxml.etree.XMLSyntaxError, Exception) as e:
                errors.append(f'  {slide_master.relative_to(self.unpacked_dir)}: 错误：{e}')
        if errors:
            print(f'未通过：发现 {len(errors)} 项幻灯片版式标识问题：')
            for error in errors:
                self._print_line(error, 300)
            print('核对后移除无效引用，或在关系文件补齐缺失的幻灯片版式。')
            return False
        else:
            if self.verbose:
                print('通过：所有版式标识均指向有效幻灯片版式')
            return True

    def validate_no_duplicate_slide_layouts(self):
        import lxml.etree
        errors = []
        slide_rels_files = list(self.unpacked_dir.glob('ppt/slides/_rels/*.xml.rels'))
        for rels_file in slide_rels_files:
            try:
                root = lxml.etree.parse(str(rels_file)).getroot()
                layout_rels = [rel for rel in root.findall(f'.//{{{self.PACKAGE_RELATIONSHIPS_NAMESPACE}}}Relationship') if 'slideLayout' in rel.get('Type', '')]
                if len(layout_rels) > 1:
                    errors.append(f'  {rels_file.relative_to(self.unpacked_dir)}：包含 {len(layout_rels)} 个 slideLayout 引用')
            except Exception as e:
                errors.append(f'  {rels_file.relative_to(self.unpacked_dir)}: 错误：{e}')
        if errors:
            print('未通过：发现重复的幻灯片版式引用：')
            for error in errors:
                self._print_line(error, 300)
            return False
        else:
            if self.verbose:
                print('通过：每张幻灯片恰有一个版式引用')
            return True

    def validate_notes_slide_references(self):
        import lxml.etree
        errors = []
        notes_slide_references = {}
        slide_rels_files = list(self.unpacked_dir.glob('ppt/slides/_rels/*.xml.rels'))
        if not slide_rels_files:
            if self.verbose:
                print('没有幻灯片关系文件，已跳过对应检查')
            return True
        for rels_file in slide_rels_files:
            try:
                root = lxml.etree.parse(str(rels_file)).getroot()
                for rel in root.findall(f'.//{{{self.PACKAGE_RELATIONSHIPS_NAMESPACE}}}Relationship'):
                    rel_type = rel.get('Type', '')
                    if 'notesSlide' in rel_type:
                        part = opc_target(rel.get('Target', ''), rels_source_part(rels_file, self.unpacked_dir), rel.get('TargetMode', ''))
                        if part:
                            slide_name = rels_file.stem.replace('.xml', '')
                            notes_slide_references.setdefault(part, []).append((slide_name, rels_file))
            except (lxml.etree.XMLSyntaxError, Exception) as e:
                errors.append(f'  {rels_file.relative_to(self.unpacked_dir)}: 错误：{e}')
        for target, references in notes_slide_references.items():
            if len(references) > 1:
                slide_names = [ref[0] for ref in references]
                errors.append(f"  备注页 '{target}' 被多张幻灯片引用：{', '.join(slide_names)}")
                for slide_name, rels_file in references:
                    errors.append(f'    - {rels_file.relative_to(self.unpacked_dir)}')
        if errors:
            print(f"未通过：发现 {len([e for e in errors if not e.startswith('    ')])} 项备注页引用问题：")
            for error in errors:
                self._print_line(error, 300)
            print('每张幻灯片可有独立备注页，不应共享同一个备注页部件。')
            return False
        else:
            if self.verbose:
                print('通过：备注页引用均无重复')
            return True
if __name__ == '__main__':
    raise RuntimeError('此模块须由 validate.py 调用，不直接执行。')
