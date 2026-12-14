# RAG的Docling(整合)

对于已检索的生成，你通常需要两样东西:转换文档，然后将其分割成已保留元数据(标题、页码)的已检索的块。 你可以直接用 SDK 的 `HybridChunker` 来做到这一点(参见[python-sdk.md](python-sdk.md#chunking-for-rag)),但为了
大多数框架 **现成装载机** 包装转换为+块这样你就不会写胶水码了

## 框架加载器

| 框架 | 软件包 | 构成部分 |
|---|---|---|
| LangChain | `langchain-docling` | `DoclingLoader` |
| LlamaIndex | `llama-index-readers-docling` (+ `llama-index-node-parser-docling`) | `DoclingReader` + Docling 节点解析器 |
| 海斯塔克，你这混蛋! | `docling-haystack` | Docling 转换器组件 |

### LangChain

```bash
pip install langchain-docling
```

```python
from langchain_docling import DoclingLoader
from langchain_docling.loader import ExportType

loader = DoclingLoader(
    file_path=["report.pdf", "https://example.com/paper.pdf"],
    export_type=ExportType.DOC_CHUNKS,  # chunked; or ExportType.MARKDOWN
)
docs = loader.load()  # list[langchain_core.documents.Document]
# each chunk keeps metadata: source, headings, page numbers
```

### LlamaIndex

```bash
pip install llama-index-readers-docling llama-index-node-parser-docling
```

```python
from llama_index.readers.docling import DoclingReader
from llama_index.node_parser.docling import DoclingNodeParser

reader = DoclingReader()
nodes = DoclingNodeParser().get_nodes_from_documents(
    reader.load_data(file_path="report.pdf")
)
```

### 海斯塔克，你这混蛋!

```bash
pip install docling-haystack
```

在海斯塔克索引管道中使用 Docling 转换器组件; 它向写入/嵌入器发送已准备好的块文件 。

## 何时跳过装填器

如果你已经用 `DocumentConverter` (控制管道) 转换，只需要块，请亲自拨打 `HybridChunker` —— 它会显示标题和源页面，并让你选择与你的嵌入模型匹配的标定器 。 参见[python-sdk.md](python-sdk.md#chunking-for-rag).

对于输入 RAG 索引的远程/规模转换，服务客户端的 `chunk()` 返回可检索的部件而无需任何本地模型——见 [service-client.md](service-client.md).

> 第三方加载器的软件包名称/ APIs 可更改; 检查每个
> 框架用于当前导入路径的 Docling 集成文件。
