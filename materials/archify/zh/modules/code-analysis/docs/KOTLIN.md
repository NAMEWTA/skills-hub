<a id="kotlin-source-analysis"></a>

# Kotlin 源码分析

在 `archify/` 包目录中运行以下命令。

```sh
node bin/archify.mjs code-analysis check /path/to/kotlin-repo --language kotlin --out out/kotlin
```

绘图流程也接受 `--language kotlin`。扫描同时发现 Kotlin 和其他受支持的语言时，若仓库根目录中有 `pom.xml`、`build.gradle(.kts)` 或 `settings.gradle(.kts)`，Kotlin 就可参与自动选择。Java 也使用这组项目标记。若构建标记只出现在子目录中，需显式指定 `--language kotlin`。运行结果会列出被略过的其他语言文件。

适配器用专为 Archify 编写的容错 Kotlin 词法分析器和递归下降解析器读取捕获的 UTF-8 源码。它不运行 Kotlin 编译器、Gradle 构建、注解处理器或大语言模型，也不需要 Kotlin 或 Java SDK。损坏或暂不支持的文件保留在 `files` 与 `parse_errors` 中，不参与依赖提取和函数指标计算。

<a id="what-is-parsed"></a>

## 可解析的语法

涵盖包、导入（包括别名和通配符）、类、接口、对象、伴生对象、枚举类、注解类、类型别名、主构造函数和次构造函数、init 块、成员及顶层函数和属性、扩展函数和属性、泛型类型参数及其上界、超类型、表达式函数体、字符串模板、原始字符串和嵌套块注释。解析器为各类声明体内的局部声明建立索引，将其证据归入 `<locals>`，避免重复计数。

<a id="dependencies"></a>

## 依赖关系

根据声明将规范类型名映射到文件，不依赖目录布局。类型引用按词法作用域依次解析。类型参数和局部分类器会遮蔽同名声明，这些名称不会指向所分析的类型。外层分类器中的嵌套分类器在作用域内可见。Kotlin 不会继承嵌套分类器，因此无须分析超类型。接下来，显式导入绑定其别名或末段名称，最后再查找同包分类器。

构造函数调用计入类型引用，不计入调用。没有类路径就无法展开通配符导入，其可能引入的名称保留为外部或未知，不猜测绑定。成员导入（`import pkg.Type.member` 或顶层成员）通过所属类型或唯一声明该成员的文件解析。

<a id="build-scope"></a>

## 构建范围

Gradle 构建脚本采用可执行的 Kotlin 或 Groovy DSL，分析时绝不求值。仅对常规源码集的可见性建模。`src/main/kotlin` 和 `src/test/kotlin` 分别形成 main 和 test 源码集。main 不能绑定任何仅在 test 中出现的声明，test 源码只能绑定本模块的测试声明。借助 Gradle 项目依赖，其他模块的 main 源码集可见，其单元测试源码仍不可见。

构建模块以 `build.gradle(.kts)`、`settings.gradle(.kts)` 或 `pom.xml` 为边界标记。与 Java 适配器对 Gradle 的处理相同，v1 尚未对依赖、插件生成的源码和构建类路径建模。混合 Kotlin 与 Java 的项目每次只分析一种语言，跨语言引用也只在选中的语言内解析。

<a id="complexity"></a>

## 复杂度

函数、构造函数、init 块、访问器和含 lambda 的属性初始化器都沿用其他适配器的度量标准。基础值为 1，随后计入 `if`、循环、`catch`、`when` 分支箭头（兜底的 `else` 不增加路径）、Elvis 运算符 `?:` 以及 `&&` 和 `||`。记录采用 Kotlin PSI 风格的定义类型（`KtNamedFunction`、`KtSecondaryConstructor`、`KtClassInitializer`、`KtProperty`），并包含精确的源码范围和摘要。

<a id="calls"></a>

## 调用

`kotlin-static-lexical-v1` 盘点度量范围内使用小写名称或简单名的调用点。只有同时满足以下条件，调用才绑定为 `kotlin-scope-function`。

- 被调用名称没有限定符。
- 调用方位于顶层，或仅处于一层没有超类型的普通类或对象内。
- 在同一作用域捕获的函数声明中，恰好一个同时匹配简单名和固定参数个数。
- 所有候选都没有默认参数或 `vararg`。
- 没有显式导入绑定同名符号。
- 该名称未被遮蔽，也不指向分类器。

在没有默认参数和可变参数时，Kotlin 能按固定参数个数精确解析重载。因此，即便有同名、参数个数不同的候选，也可以完成绑定。带接收者限定的调用、链式调用、泛型调用和动态调用仍标为未解析，并注明原因。这种绑定只表明源码中存在候选，不能证明代码编译成功、候选适用或运行时会分派到该候选。

<a id="limitations"></a>

## 限制

解析器具备容错能力，不依赖编译器。绑定模型未覆盖类型推断、委托属性的解析语义、运算符约定、`invoke` 约定调用、带隐式 `it` 的 lambda、扩展的接收者类型和标准库默认导入。含局部分类器的作用域内，引用会标记为不确定，绝不猜测。
