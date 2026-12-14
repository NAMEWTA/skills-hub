// 为 pptxgenjs 生成的文稿设置主题名称与颜色。pptxgenjs 会设置 pres.theme 中的两类字体，
// 但配色仍固定为 Office 调色板；需要写入 ppt/theme/theme1.xml 才能使用文稿自己的主题色。
//
//   const { applyTheme } = require("<技能目录>/scripts/apply_theme.js");
//   await pres.writeFile({ fileName: "演示文稿.pptx" });
//   await applyTheme("演示文稿.pptx", {
//     name: "项目主题",
//     colors: { dk1, lt1, dk2, lt2, accent1, accent2, accent3, accent4, accent5, accent6, hlink, folHlink },
//   });   // 忽略 headFontFace 等额外字段；十二个颜色也可以直接与 name 并列
//
// 命令行用法：node scripts/apply_theme.js 演示文稿.pptx 主题.json [输出.pptx]
//
// 颜色必须是六位十六进制值，不带 #。第三个参数可指定新输出；省略时会原地修改文稿。
// 将主题色标识传给仅接收十六进制颜色的选项会写入无效颜色，本脚本发现后报错且不写文件。
//
// 在 pres.writeFile() 之后执行，同时修正 <c:crossesAt val="autoZero"/>，并拒绝无效虚线样式，
// 避免这两类 pptxgenjs 输出问题触发 PowerPoint 的修复提示。
const fs = require("fs");

// 从 pptxgenjs 的安装位置查找随附 jszip，避免仅用 require("jszip") 无法解析依赖。
// 查找从本脚本目录向上进行，再使用 NODE_PATH 和 Node 全局目录；不从调用者工作目录开始。
function loadJSZip() {
	try {
		return require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));
	} catch {
		throw new Error(`无法从 ${__filename} 找到 pptxgenjs 及随附的 jszip。若依赖安装在其他脚本旁，请将 NODE_PATH 指向对应 node_modules 目录后运行。未修改文件。`);
	}
}

const SLOTS = ["dk1", "lt1", "dk2", "lt2", "accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink", "folHlink"];
// 错误提示中的文稿名称或值需加引号、限制长度，并转义不可打印字符。
const shown = (s) => JSON.stringify(String(s).slice(0, 80)).replace(/[\p{C}\u2028\u2029]/gu, (c) => "\\u{" + c.codePointAt(0).toString(16) + "}");
const DASHES = ["solid", "dot", "dash", "lgDash", "dashDot", "lgDashDot", "lgDashDotDot", "sysDash", "sysDot", "sysDashDot", "sysDashDotDot"];

function themeXml(xml, theme) {
	if (!theme || !theme.name) throw new Error("缺少 theme.name 主题名称。未修改文件。");
	// 名称写入 XML 属性前，去除控制字符并转义 &、<、> 与双引号。
	const name = String(theme.name).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
	const colors = theme.colors || theme; // 支持嵌套颜色对象，也支持与 name 并列的颜色字段。
	for (const k of SLOTS) {
		if (!/^[0-9A-Fa-f]{6}$/.test(String(colors[k]))) throw new Error(`theme.colors.${k} 当前为 ${JSON.stringify(colors[k])}；必须提供不带 # 的六位十六进制颜色。颜色字段为：${SLOTS.join(" ")}。未修改文件。`);
	}
	const scheme = `<a:clrScheme name="${name}">` + SLOTS.map((k) => `<a:${k}><a:srgbClr val="${String(colors[k]).toUpperCase()}"/></a:${k}>`).join("") + "</a:clrScheme>";
	// 使用函数替换，避免名称中的 $ 被当作替换模式。
	// 主题、配色和字体方案都要更新名称，避免仍显示默认 Office 名称。
	const out = xml
		.replace(/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/, () => scheme)
		.replace(/(<a:(?:theme|fontScheme)\b[^>]*?\bname=")[^"]*"/g, (_, head) => `${head}${name}"`);
	if (!out.includes(scheme)) throw new Error("ppt/theme/theme1.xml 中没有可替换的 <a:clrScheme>；本脚本要求使用 pptxgenjs 生成的主题部件。未修改文件。");
	return out;
}

async function applyTheme(deckPath, theme, outPath = deckPath) {
	const zip = await loadJSZip().loadAsync(fs.readFileSync(deckPath));
	const part = "ppt/theme/theme1.xml"; // pptxgenjs 生成的主题部件，由幻灯片母版和讲稿母版共用。
	if (!zip.file(part)) throw new Error(`${deckPath} 缺少 ${part}；本脚本适用于 pptxgenjs 生成的文稿。未修改文件。`);
	zip.file(part, themeXml(await zip.file(part).async("string"), theme));

	// 将主题色标识传给仅接受十六进制颜色的选项，会写成无效的 <a:srgbClr val="bg2"/>。
	// pptxgenjs 本身不报警，因此在此处检查并停止。
	for (const name of Object.keys(zip.files)) {
		if (!name.endsWith(".xml")) continue;
		const xml = await zip.file(name).async("string");
		const bad = xml.match(/<a:srgbClr val="((?![0-9A-Fa-f]{6}")[^"]*)"/);
		if (bad) throw new Error(`${shown(name)} 中 <a:srgbClr> 的 val 为 ${shown(bad[1])}，不是六位十六进制颜色。通常是将主题色标识传给了仅接受十六进制颜色的选项，例如 valGridLine.color、catGridLine.color、shadow.color，或单系列条形图的 chartColors / invertedColors。请使用主题对象中的六位颜色值并重新生成。未修改文件。`);

		// pptxgenjs 不校验虚线选项，数组会被写成 solid,dash 等无效字符串。
		const dash = [...xml.matchAll(/<a:prstDash val="([^"]*)"/g)].find((m) => !DASHES.includes(m[1].trim()));
		if (dash) throw new Error(`${shown(name)} 中 <a:prstDash> 的 val 为 ${shown(dash[1])}，不是有效虚线样式，会触发 PowerPoint 修复提示。请为 line.dashType、图表 lineDash、catAxisLineStyle 或 valAxisLineStyle 选择以下单个值：${DASHES.join(" ")}。其中 lineDash 适用于整张图表，不能传数组。修正后重新生成。未修改文件。`);

		// pptxgenjs 将 valAxisCrossesAt: 0 写成 <c:crossesAt val="autoZero"/>，但 crossesAt 要求数值。
		// 将其改为 <c:crosses>，保留在零点交叉的相同含义。
		if (xml.includes('<c:crossesAt val="autoZero"/>')) zip.file(name, xml.replaceAll('<c:crossesAt val="autoZero"/>', '<c:crosses val="autoZero"/>'));
	}
	// pptxgenjs 会写入 ppt/slides/ 等目录条目，它们不是文稿部件，并可能影响云端协同编辑。
	// 只删除目录条目，不使用会连同内部文件一起删除的 zip.remove()。
	for (const name of Object.keys(zip.files)) if (zip.files[name].dir) delete zip.files[name];

	fs.writeFileSync(outPath, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

module.exports = { applyTheme };

if (require.main === module) {
	const [deck, themeFile, out] = process.argv.slice(2);
	if (!deck || !themeFile) {
		console.error("用法：node apply_theme.js 演示文稿.pptx 主题.json [输出.pptx]");
		process.exit(2);
	}
	let theme;
	try {
		theme = JSON.parse(fs.readFileSync(themeFile, "utf8"));
	} catch (e) {
		console.error(`错误：无法将 ${themeFile} 读取为 JSON（${e.message}）。未修改文件。`);
		process.exit(1);
	}
	applyTheme(deck, theme, out || deck).then(
		() => console.log(`主题已写入 ${out || deck}`),
		(e) => { console.error(`错误：${e.message}`); process.exit(1); }
	);
}
