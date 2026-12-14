// 给一个演示文稿 pptxgenjs 写了自己的主题颜色和主题名称。 pptxgenjs 设置主题的
// 两种字体( 前题) 但硬码 Office 调色板，所以方案颜色解析到 Office
// 蓝色和橙色，直到演示文稿的颜色被写成 ppt/theom/ theme1.xml.
//
//   const { applyTheme} = 需要 ("<this skill's directory>/scripts/ apply_theme.js");
//   等待预览。 writeFile({fileName: " deck.pptx " ) ;
//   等待 applyTheme ("deck.pptx", {
//     名称:"北风",
//     颜色 : { dk1, lt1, dk2, lt2, 重音1, 重音2, 重音3, 重音4, 重音5, 重音6, hlink, folHlink },
//   }) ; // 额外密钥( headFontFace, ...) 被忽略，十二种颜色可能坐落在名字旁边
//
//   node scripts/apply_theme.js deck.pptx theme.json [out.pptx]     # the same, from a shell
//
// 颜色为六十六进制数字，不为"#" 。 除非有第三个参数，演示文稿会被重写到原位 
// 命名另一个文件。如果演示文稿上的某个颜色不是6,则它会丢弃、改变任何内容
// 十六进制数字，这就是一个方案颜色传递到只使用六进制选项时所变成的颜色。
//
// writeFile( 预告后重写演示文稿的一步) , 它也会处理 pptxgenjs 写下的两个错误
// 也就是说， PowerPoint 准备修复演示文稿:它修补 <c:crossesAt val="autoZero"/>,则它
// 扔到一条不是破折线样式的线上。
const fs = require("fs");

// jszip 与 pptxgenjs 一起来，但并非总是在赤裸的需要( “ Jszip ”) 找到时安装 
// 它，因此它从 pptxgenjs 边上装入。 两者都按照此文件中任何要求的方式找到 
// 将会找到它们: 从文件目录向上，然后是 NODE_PATH 和 Node 的全球文件夹 。
// 工作目录或调用脚本目录上没有开始搜索。
function loadJSZip() {
	try {
		return require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));
	} catch {
		throw new Error(`pptxgenjs and the jszip that comes with it cannot be found from ${__filename}. If pptxgenjs is installed beside your own script, run node with NODE_PATH set to that node_modules folder. Nothing was changed.`);
	}
}

const SLOTS = ["dk1", "lt1", "dk2", "lt2", "accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink", "folHlink"];
// 演示文稿上的名字或值对于一个错误，一个模型读作:引用，剪切，没有无法打印的左生。
const shown = (s) => JSON.stringify(String(s).slice(0, 80)).replace(/[\p{C}\u2028\u2029]/gu, (c) => "\\u{" + c.codePointAt(0).toString(16) + "}");
const DASHES = ["solid", "dot", "dash", "lgDash", "dashDot", "lgDashDot", "lgDashDotDot", "sysDash", "sysDot", "sysDashDot", "sysDashDotDot"];

function themeXml(xml, theme) {
	if (!theme || !theme.name) throw new Error("theme.name is required. Nothing was changed.");
	// 名称会进入XML属性:放下控制字符，逃脱 & < > 和双引号。
	const name = String(theme.name).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
	const colors = theme.colors || theme; // { name, colors: {...} }, or flat { name, dk1, ... }
	for (const k of SLOTS) {
		if (!/^[0-9A-Fa-f]{6}$/.test(String(colors[k]))) throw new Error(`theme.colors.${k} is ${JSON.stringify(colors[k])}; it must be six hex digits with no "#" (slots: ${SLOTS.join(" ")}). Nothing was changed.`);
	}
	const scheme = `<a:clrScheme name="${name}">` + SLOTS.map((k) => `<a:${k}><a:srgbClr val="${String(colors[k]).toUpperCase()}"/></a:${k}>`).join("") + "</a:clrScheme>";
	// 函数替换，所以名称中的"$"不读作替换模式。
	// 主题、其颜色方案和字体方案各带一个名称;没有人应该说Office。
	const out = xml
		.replace(/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/, () => scheme)
		.replace(/(<a:(?:theme|fontScheme)\b[^>]*?\bname=")[^"]*"/g, (_, head) => `${head}${name}"`);
	if (!out.includes(scheme)) throw new Error("ppt/theme/theme1.xml has no <a:clrScheme> to replace; this script expects the theme part pptxgenjs writes. Nothing was changed.");
	return out;
}

async function applyTheme(deckPath, theme, outPath = deckPath) {
	const zip = await loadJSZip().loadAsync(fs.readFileSync(deckPath));
	const part = "ppt/theme/theme1.xml"; // the one theme part pptxgenjs writes; the slide master and the notes master share it
	if (!zip.file(part)) throw new Error(`${deckPath} has no ${part}; this script is for decks pptxgenjs wrote. Nothing was changed.`);
	zip.file(part, themeXml(await zip.file(part).async("string"), theme));

	// 给一个只使用十六进制选项的图案颜色为 <a:srgbClr val="bg2"/> 
	// 不是颜色。 pptxgenjs 不 警告，请在这里停止 。
	for (const name of Object.keys(zip.files)) {
		if (!name.endsWith(".xml")) continue;
		const xml = await zip.file(name).async("string");
		const bad = xml.match(/<a:srgbClr val="((?![0-9A-Fa-f]{6}")[^"]*)"/);
		if (bad) throw new Error(`${shown(name)} has an <a:srgbClr> whose val is ${shown(bad[1])}, not six hex digits. Usually a scheme color was given to an option that takes hex only (valGridLine.color, catGridLine.color, shadow.color, or chartColors / invertedColors on a one-series bar chart). Pass the six-digit hex from your theme object there and rebuild. Nothing was changed.`);

		// pptxgenjs通过不规范的写一个破折号选项，和一个阵列作为"solid,dash".
		const dash = [...xml.matchAll(/<a:prstDash val="([^"]*)"/g)].find((m) => !DASHES.includes(m[1].trim()));
		if (dash) throw new Error(`${shown(name)} has an <a:prstDash> whose val is ${shown(dash[1])}, which is not a dash style, and PowerPoint would offer to repair the deck. Give line.dashType, a chart's lineDash (one word for the whole chart, not an array), catAxisLineStyle or valAxisLineStyle one of: ${DASHES.join(" ")}. Then rebuild. Nothing was changed.`);

		// pptxgenjs写valAxisCrossesAt:0为<c:crossesAt val="autoZero"/>. <c:crossesAt> takes
		// 数字; 单词属于 <c:crosses>, 其中表示相同: 十字为零。
		if (xml.includes('<c:crossesAt val="autoZero"/>')) zip.file(name, xml.replaceAll('<c:crossesAt val="autoZero"/>', '<c:crosses val="autoZero"/>'));
	}
	// 文件夹的 ZIP 条目 ("ppt/ slips/") 不是一个部件，pptxgenjs 每个文件夹写一个。
	// 云共同编辑服务报告载有问题的编辑演示文稿，已丢弃
	// 此处不保存空间 。 (zip.remove () 也会拿走文件夹的文件 。)
	for (const name of Object.keys(zip.files)) if (zip.files[name].dir) delete zip.files[name];

	fs.writeFileSync(outPath, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

module.exports = { applyTheme };

if (require.main === module) {
	const [deck, themeFile, out] = process.argv.slice(2);
	if (!deck || !themeFile) {
		console.error("usage: node apply_theme.js deck.pptx theme.json [out.pptx]");
		process.exit(2);
	}
	let theme;
	try {
		theme = JSON.parse(fs.readFileSync(themeFile, "utf8"));
	} catch (e) {
		console.error(`Error: cannot read ${themeFile} as JSON (${e.message}). Nothing was changed.`);
		process.exit(1);
	}
	applyTheme(deck, theme, out || deck).then(
		() => console.log(`Theme written to ${out || deck}`),
		(e) => { console.error(`Error: ${e.message}`); process.exit(1); }
	);
}
