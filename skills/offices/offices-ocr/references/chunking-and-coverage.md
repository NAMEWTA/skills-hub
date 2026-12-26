# 语义切块与源页覆盖

切块服务于检索和后续处理；不能用检索命中数量、块数或接口成功证明整份文档已读完。
先完成结构解析与页覆盖清单，再切块；转换阶段失败的页面必须继续保留为待处理项。

## 切块方式

| 目的 | 处理方式 |
|---|---|
| 按 PDF 物理页切分文件 | 使用可用的本地拆页工具或已安装的 `offices-pdf`，保留原页号映射 |
| 按标题和段落切成检索片段 | Docling 层级或混合切块 |
| 控制每块词元数量 | `HybridChunker` 配合匹配检索模型的分词器 |
| 处理长表格或跨页表格 | 保留表头、源表格标识、页号及续接关系，人工或 Agent 复核 |

`HybridChunker` 先依据结构切分，再按词元预算处理过长内容；
`merge_peers=True` 可合并相邻同层片段。传入分词器对象，不能传模型名称字符串。
分词器必须在安装阶段下载好，运行时只从已存在的本地目录加载。

```python
import hashlib
import json
import os
from pathlib import Path
from transformers import AutoTokenizer
from docling.chunking import HybridChunker
from docling_core.transforms.chunker.tokenizer.huggingface import HuggingFaceTokenizer

# doc 来自结构化解析；INPUT_FILE 与分词器目录由部署和本次任务提供
tokenizer_path = Path(os.environ["WEKNORA_SKILL_DIR"]) / "models" / "chunk-tokenizer"
base_tokenizer = AutoTokenizer.from_pretrained(str(tokenizer_path), local_files_only=True)
tokenizer = HuggingFaceTokenizer(tokenizer=base_tokenizer, max_tokens=512)
chunker = HybridChunker(tokenizer=tokenizer, merge_peers=True)
source = Path(os.environ["INPUT_FILE"]).resolve()
digest = hashlib.sha256()
with source.open("rb") as source_stream:
    for block in iter(lambda: source_stream.read(1024 * 1024), b""):
        digest.update(block)
source_hash = digest.hexdigest()
target = Path(os.environ["WEKNORA_SKILL_OUTPUT_DIR"]) / "chunks.jsonl"
with target.open("x", encoding="utf-8") as stream:
    for index, chunk in enumerate(chunker.chunk(doc), start=1):
        # 从真实文档条目的来源记录取页号，不推断 meta.origin.page_no
        items = getattr(chunk.meta, "doc_items", []) or []
        pages = sorted({prov.page_no for item in items for prov in getattr(item, "prov", [])})
        record = {
            "chunk_id": f"{source_hash[:16]}-{index}",
            "source": str(source),
            "source_sha256": source_hash,
            "headings": chunk.meta.headings,
            "page_numbers": pages,
            "text": chunk.text,
            "contextualized_text": chunker.contextualize(chunk),
            "metadata": chunk.meta.model_dump(mode="json"),
        }
        stream.write(json.dumps(record, ensure_ascii=False) + "\n")
```

本例保留完整块元数据，包括解析器实际提供的来源坐标。没有 `prov` 的条目保持页号为空，
不得补造页码。安装版本的类型结构若变化，应核对实际数据后调整，而不是假定
`chunk.meta.origin` 必有单页号；一个块可能同时跨越多页。

如需要 OpenAI 词元算法，可由安装阶段准备 `docling-core[chunking-openai]` 和词表，
通过 `OpenAITokenizer` 包装 `tiktoken`。选用的分词算法与块预算应匹配最终嵌入模型。
LangChain、LlamaIndex、Haystack 的加载器属于独立框架集成，基础技能不自动安装或执行它们；
已有项目集成可以消费这里输出的 JSONL，不必再次转换源文档。

## 覆盖清单

每份源文档至少记录以下内容，实际文件格式可采用 JSON：

| 内容 | 核对方式 |
|---|---|
| 源文件标识 | 原始路径、SHA-256、输入类型；多次重试使用同一原件 |
| 源总页数与请求范围 | 用独立本地页清单核对，注明页码从 1 开始 |
| 页面结果 | 成功、空文字、失败、未请求、待 OCR 或待人工复核 |
| 处理依据 | 引擎、版本、语言、模型、切分批次、转换状态与错误 |
| 文本与对象来源 | 源页号、坐标、标题层级、表格与图片标识 |
| 审阅状态 | 区分已处理、已核对、仍未解决；处理成功不自动等于审阅完成 |

拆分后的第 1 页可能对应原件第 101 页，必须在合并结果前映射回原始页号。
正文印刷页码和文件页序也分开记录。Word 等流式文档没有稳定物理页时，不制造页覆盖率；
使用章节、段落、表格标识，确需物理页覆盖则先固定字体和渲染环境生成 PDF。

页数相等仍可能漏掉页内区域、脚注或跨页表格。抽查需要关注乱码、重复文本、
扫描边缘、金额、否定词、表头延续与附件；空文字页必须核对是否真空白。
只有逐项对账后才能说明已完成的范围，未解决项随产物交付。
