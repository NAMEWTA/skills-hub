#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""只读探查 Excel、CSV 和 TSV 的结构、统计与质量。
用法：xlsx_reader.py 输入文件 [--sheet 工作表] [--quality] [--json]。
公式缓存缺失不代表零值；保留输入文件。"""
import sys
import sys
import json
import argparse
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from xlsx_common import ChineseArgumentParser
from pathlib import Path

def detect_and_load(file_path: str, sheet_name_filter: str | None=None) -> dict:
    """只读载入文件，返回工作表名到 DataFrame 的映射。"""
    try:
        import pandas as pd
    except ImportError:
        raise RuntimeError('缺少 pandas 依赖，请由部署流程安装本技能 requirements.txt；任务期间不临时安装。')
    path = Path(file_path)
    if not path.exists():
        raise FileNotFoundError(f'找不到文件：{file_path}')
    suffix = path.suffix.lower()
    if suffix in ('.xlsx', '.xlsm'):
        target = sheet_name_filter if sheet_name_filter else None
        result = pd.read_excel(file_path, sheet_name=target)
        if isinstance(result, dict):
            return result
        else:
            return {sheet_name_filter: result}
    elif suffix in ('.csv', '.tsv'):
        sep = '\t' if suffix == '.tsv' else ','
        encodings = ['utf-8-sig', 'gbk', 'utf-8', 'latin-1']
        last_error = None
        for enc in encodings:
            try:
                import pandas as pd
                df = pd.read_csv(file_path, sep=sep, encoding=enc)
                df._reader_encoding = enc
                return {path.stem: df}
            except (UnicodeDecodeError, Exception) as e:
                last_error = e
                continue
        raise ValueError(f'无法解码 {file_path}；已尝试编码：{encodings}；最后诊断：{last_error}')
    elif suffix == '.xls':
        raise ValueError('.xls 是旧二进制格式，本脚本不直接读取；可用已声明的 xlrd 读取，或先转换副本为 .xlsx。')
    else:
        raise ValueError(f'不支持的文件格式：{suffix}；支持格式：.xlsx、.xlsm、.csv、.tsv')

def explore_structure(sheets: dict) -> dict:
    """提取各工作表的行列、类型、空值与预览。"""
    result = {}
    for sheet_name, df in sheets.items():
        null_counts = df.isnull().sum()
        null_info = {col: {'count': int(cnt), 'pct': round(cnt / max(len(df), 1) * 100, 1)} for col, cnt in null_counts.items() if cnt > 0}
        result[sheet_name] = {'shape': {'rows': df.shape[0], 'cols': df.shape[1]}, 'columns': list(df.columns), 'dtypes': {col: str(dtype) for col, dtype in df.dtypes.items()}, 'null_columns': null_info, 'preview': df.head(5).to_dict(orient='records')}
    return result

def audit_quality(sheets: dict) -> dict:
    """检查空值、重复行、混合类型、年份和潜在异常值。"""
    import pandas as pd
    findings = {}
    for sheet_name, df in sheets.items():
        sheet_findings = []
        null_counts = df.isnull().sum()
        for col, cnt in null_counts.items():
            if cnt > 0:
                pct = round(cnt / max(len(df), 1) * 100, 1)
                sheet_findings.append({'type': 'null_values', 'column': col, 'count': int(cnt), 'pct': pct, 'note': f"列 '{col}' 包含 {cnt} 个空值（{pct}%）。若此列包含公式，空值可能表示缓存尚未填充，需要实际重算后再判断。"})
        dup_count = int(df.duplicated().sum())
        if dup_count > 0:
            sheet_findings.append({'type': 'duplicate_rows', 'count': dup_count, 'note': f'{dup_count} 行完全重复的数据。'})
        for col in df.select_dtypes(include='object').columns:
            numeric_converted = pd.to_numeric(df[col], errors='coerce')
            convertible = int(numeric_converted.notna().sum())
            non_null_total = int(df[col].notna().sum())
            if 0 < convertible < non_null_total:
                sheet_findings.append({'type': 'mixed_type', 'column': col, 'convertible_to_numeric': convertible, 'non_convertible': non_null_total - convertible, 'note': f"列 '{col}' 可能混合了类型：{convertible} 个值可解析为数字，{non_null_total - convertible} 个不能。可用 pd.to_numeric(df[col], errors='coerce') 统一，并记录不能转换的行。"})
        for col in df.select_dtypes(include='number').columns:
            col_lower = str(col).lower()
            if 'year' in col_lower or 'yr' in col_lower or '年' in col_lower:
                if df[col].dropna().between(1900, 2200).all():
                    if df[col].dtype == float:
                        sheet_findings.append({'type': 'year_as_float', 'column': col, 'note': f"列 '{col}' 可能是按浮点数存储的年份。确认无空值后可用 df[col].astype(int).astype(str) 转成整洁年份文本。"})
        for col in df.select_dtypes(include='number').columns:
            series = df[col].dropna()
            if len(series) < 4:
                continue
            Q1, Q3 = (series.quantile(0.25), series.quantile(0.75))
            IQR = Q3 - Q1
            if IQR == 0:
                continue
            outlier_mask = (df[col] < Q1 - 1.5 * IQR) | (df[col] > Q3 + 1.5 * IQR)
            outlier_count = int(outlier_mask.sum())
            if outlier_count > 0:
                sheet_findings.append({'type': 'outliers_iqr', 'column': col, 'count': outlier_count, 'note': f"列 '{col}' 包含 {outlier_count} 个潜在异常值（超出 1.5×IQR 范围：[{Q1 - 1.5 * IQR:.2f}, {Q3 + 1.5 * IQR:.2f}])."})
        findings[sheet_name] = sheet_findings
    return findings

def compute_stats(sheets: dict) -> dict:
    """按工作表计算数值列描述统计。"""
    stats = {}
    for sheet_name, df in sheets.items():
        numeric_df = df.select_dtypes(include='number')
        if numeric_df.empty:
            stats[sheet_name] = {}
            continue
        desc = numeric_df.describe().round(4)
        stats[sheet_name] = desc.to_dict()
    return stats

def render_report(file_path: str, structure: dict, quality: dict, stats: dict) -> str:
    lines = []
    p = lines.append
    p('=' * 60)
    p(f'分析报告：{Path(file_path).name}')
    p('=' * 60)
    sheet_list = list(structure.keys())
    total_rows = sum((s['shape']['rows'] for s in structure.values()))
    p(f"\n工作表（{len(sheet_list)}): {', '.join(sheet_list)}")
    p(f'全部工作表数据总行数：{total_rows:,}')
    for sheet_name, info in structure.items():
        p(f"\n{'─' * 50}")
        p(f'工作表：{sheet_name}')
        p(f"{'─' * 50}")
        p(f"  大小：{info['shape']['rows']:,} 行 × {info['shape']['cols']} 列")
        p(f"  列：{info['columns']}")
        p('\n  列类型：')
        for col, dtype in info['dtypes'].items():
            p(f'    {col}: {dtype}')
        if info['null_columns']:
            p('\n  存在空值的列：')
            for col, null_info in info['null_columns'].items():
                p(f"    {col}: {null_info['count']} 个空值（{null_info['pct']}%)")
        else:
            p('\n  未发现空值')
        sheet_stats = stats.get(sheet_name, {})
        if sheet_stats:
            p('\n  数值列统计：')
            numeric_cols = list(sheet_stats.keys())
            for col in numeric_cols[:6]:
                col_stats = sheet_stats[col]
                p(f'    {col}:')
                p(f"      数量={col_stats.get('count', 'N/A')}  均值={col_stats.get('mean', 'N/A')}  最小值={col_stats.get('min', 'N/A')}  最大值={col_stats.get('max', 'N/A')}")
            if len(numeric_cols) > 6:
                p(f'    ……另有 {len(numeric_cols) - 6} 个其他数值列')
        sheet_quality = quality.get(sheet_name, [])
        if sheet_quality:
            p(f'\n  数据质量问题（{len(sheet_quality)} 项）：')
            for finding in sheet_quality:
                p(f"    [{finding['type'].upper()}] {finding['note']}")
        else:
            p('\n  未发现数据质量问题')
        if info['preview']:
            p('\n  前三行预览：')
            import pandas as pd
            preview_df = pd.DataFrame(info['preview'][:3])
            for line in preview_df.to_string(index=False).splitlines():
                p(f'    {line}')
    p('\n' + '=' * 60)
    quality_issue_count = sum((len(v) for v in quality.values()))
    if quality_issue_count == 0:
        p('结论：未发现数据质量问题。')
    else:
        p(f'结论：{quality_issue_count} 项数据质量问题，详见上述记录。')
    p('=' * 60)
    return '\n'.join(lines)

def main() -> None:
    parser = ChineseArgumentParser(description='只读分析 Excel、CSV 和 TSV 文件，保持原件不变。')
    parser.add_argument('file', help='.xlsx、.xlsm、.csv 或 .tsv 文件路径')
    parser.add_argument('--sheet', help='只分析指定工作表', default=None)
    parser.add_argument('--json', action='store_true', help='输出供程序读取的 JSON')
    parser.add_argument('--quality', action='store_true', help='仅检查数据质量，跳过统计计算')
    args = parser.parse_args()
    try:
        sheets = detect_and_load(args.file, sheet_name_filter=args.sheet)
    except (FileNotFoundError, ValueError, RuntimeError) as e:
        print(f'错误：{e}', file=sys.stderr)
        sys.exit(1)
    structure = explore_structure(sheets)
    quality = audit_quality(sheets)
    stats = {} if args.quality else compute_stats(sheets)
    if args.json:
        output = {'file': args.file, 'structure': structure, 'quality': quality, 'stats': stats}
        print(json.dumps(output, indent=2, ensure_ascii=False, default=str))
    else:
        report = render_report(args.file, structure, quality, stats)
        print(report)
if __name__ == '__main__':
    main()
