"""Office 结构、Word 修订与 PowerPoint 验证器的公共导出。"""
from .base import BaseSchemaValidator
from .docx import DOCXSchemaValidator
from .pptx import PPTXSchemaValidator
from .redlining import RedliningValidator
__all__ = ['BaseSchemaValidator', 'DOCXSchemaValidator', 'PPTXSchemaValidator', 'RedliningValidator']
