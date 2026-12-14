# -*- coding: utf-8 -*-
"""把课程报告的 Markdown 忠实转换为符合课程报告排版规范的完整 HTML。
- 表格 -> <table thead/tbody>
- 代码块(含 mermaid/ASCII/JSON/bash) -> <pre> 保留等宽
- 引用块 -> 强调段落
- 标题 -> h1(章)/h2(节)/h3(小节)，并自动生成 nav.doc-toc 目录
- 封面 + 目录 + 正文三段，页脚页码，正文页码从 1 重起
"""
import re, sys, html
from pathlib import Path


def esc(s):
    return html.escape(s, quote=False)


def inline(s):
    """行内格式：代码、粗体、链接。"""
    s = esc(s)
    s = re.sub(r'`([^`]+)`', r'<code>\1</code>', s)
    s = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', s)
    s = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'\1', s)  # 链接去掉URL只留文字
    return s


def slug(i):
    return f"section-{i}"


def parse(md_text):
    lines = md_text.splitlines()
    out = []          # 正文 HTML 片段
    toc = []          # (level, text, id)
    i = 0
    n = len(lines)
    h1_count = 0
    seq = 0  # 全局标题序号，用于唯一锚点
    in_code = False
    code_buf = []
    code_lang = ''
    list_type = None  # 'ul' or 'ol'
    list_buf = []

    def flush_list():
        nonlocal list_type, list_buf
        if list_buf:
            tag = list_type or 'ul'
            out.append(f'<{tag}>' + ''.join(f'<li>{inline(x)}</li>' for x in list_buf) + f'</{tag}>')
            list_buf = []
            list_type = None

    def flush_code():
        nonlocal code_buf, code_lang
        if code_buf:
            body = '\n'.join(code_buf)
            out.append(f'<pre class="code-block">{esc(body)}</pre>')
            code_buf = []
            code_lang = ''

    while i < n:
        line = lines[i]

        # 代码块
        if line.strip().startswith('```'):
            if not in_code:
                flush_list()
                in_code = True
                code_lang = line.strip()[3:].strip()
            else:
                flush_code()
                in_code = False
            i += 1
            continue
        if in_code:
            code_buf.append(line)
            i += 1
            continue

        s = line.rstrip()

        # 空行
        if not s.strip():
            flush_list()
            i += 1
            continue

        # 标题
        m = re.match(r'^(#{1,4})\s+(.+)$', s)
        if m:
            flush_list(); flush_code()
            level = len(m.group(1))
            text = m.group(2).strip()
            # 去掉行内 markdown 标记用于目录文本
            toc_text = re.sub(r'[`*]', '', re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', text))
            if level == 1:
                h1_count += 1
                seq += 1
                sid = slug(seq)
                toc.append((1, toc_text, sid))
                out.append(f'<h1 id="{sid}">{inline(text)}</h1>')
            elif level == 2:
                seq += 1
                sid = slug(seq)
                toc.append((2, toc_text, sid))
                out.append(f'<h2 id="{sid}">{inline(text)}</h2>')
            else:
                seq += 1
                out.append(f'<h3 id="{slug(seq)}">{inline(text)}</h3>')
            i += 1
            continue

        # 表格：检测 | 开头且下一行是分隔行
        if s.strip().startswith('|') and i + 1 < n and re.match(r'^\s*\|?[\s:\-|]+\|?\s*$', lines[i+1]):
            flush_list(); flush_code()
            header = [c.strip() for c in s.strip().strip('|').split('|')]
            i += 2  # 跳过分隔行
            rows = []
            while i < n and lines[i].strip().startswith('|'):
                cells = [c.strip() for c in lines[i].strip().strip('|').split('|')]
                rows.append(cells)
                i += 1
            thead = ''.join(f'<th>{inline(c)}</th>' for c in header)
            tbody = ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in row) + '</tr>' for row in rows)
            out.append(f'<table class="data-table"><thead><tr>{thead}</tr></thead><tbody>{tbody}</tbody></table>')
            continue

        # 引用块
        if s.strip().startswith('>'):
            flush_list(); flush_code()
            content = re.sub(r'^\s*>\s?', '', s)
            out.append(f'<p class="callout">&nbsp;&nbsp;{inline(content)}</p>')
            i += 1
            continue

        # 分隔线
        if re.match(r'^\s*---+\s*$', s):
            flush_list(); flush_code()
            i += 1
            continue

        # 无序列表
        m = re.match(r'^\s*[-*]\s+(.+)$', s)
        if m:
            flush_code()
            if list_type and list_type != 'ul':
                flush_list()
            list_type = 'ul'
            list_buf.append(m.group(1))
            i += 1
            continue

        # 有序列表
        m = re.match(r'^\s*\d+\.\s+(.+)$', s)
        if m:
            flush_code()
            if list_type and list_type != 'ol':
                flush_list()
            list_type = 'ol'
            list_buf.append(m.group(1))
            i += 1
            continue

        # 普通段落
        flush_list(); flush_code()
        out.append(f'<p>{inline(s)}</p>')
        i += 1

    flush_list(); flush_code()
    return '\n'.join(out), toc


def build_toc(toc):
    if not toc:
        return ''
    items = []
    for level, text, sid in toc:
        if level == 1:
            items.append(f'<li><a href="#{sid}">{esc(text)}</a></li>')
        else:
            items.append(f'<li class="toc-sub"><a href="#{sid}">{esc(text)}</a></li>')
    return ('<nav class="doc-toc" aria-label="文档目录">'
            '<p class="toc-title">目录</p>'
            '<ol class="toc-list">' + ''.join(items) + '</ol></nav>')


def build_html(title, subtitle, meta_lines, body, toc, date_str):
    toc_html = build_toc(toc)
    cover_meta = ''.join(f'<p class="cover-meta">{inline(x)}</p>' for x in meta_lines)
    return f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="docx-page-size" content="A4">
<title>{esc(title)}</title>
<style>
:root {{
  --fs-cover-title: 30pt;
  --fs-h1: 18pt;
  --fs-h2: 15pt;
  --fs-h3: 13pt;
  --fs-body: 12pt;
  --fs-small: 10.5pt;
  --ff-body: "SimSun", "宋体", serif;
  --ff-heading: "SimHei", "黑体", sans-serif;
  --ff-mono: "Consolas", "Courier New", monospace;
  --fw-bold: 700;
  --color-primary: #000000;
  --color-text: #000000;
  --color-muted: #000000;
  --color-border: #000000;
  --color-bg: #FFFFFF;
  --spacing-paragraph: 0.6em;
  --spacing-section: 1.4em;
  --margin-page: 2.6cm;
  --page-content-width: 15.6cm;
}}
@page {{
  margin: var(--margin-page);
  @bottom-center {{ content: counter(page); font-size: var(--fs-small); }}
}}
@page cover {{
  margin: var(--margin-page);
  @bottom-center {{ content: none; }}
}}
section[role="cover"] {{ page: cover; }}
body {{
  max-width: var(--page-content-width);
  margin-left: auto; margin-right: auto;
  font-family: var(--ff-body);
  font-size: var(--fs-body);
  color: var(--color-text);
  line-height: 1.6;
}}
p {{ text-indent: 2em; text-align: justify; font-size: var(--fs-body); font-family: var(--ff-body); margin: var(--spacing-paragraph) 0; }}
h1 {{ font-family: var(--ff-heading); font-size: var(--fs-h1); color: var(--color-primary); font-weight: var(--fw-bold); margin-top: var(--spacing-section); margin-bottom: 0.6em; text-indent: 0; }}
h2 {{ font-family: var(--ff-heading); font-size: var(--fs-h2); color: var(--color-text); font-weight: var(--fw-bold); margin-top: 1.1em; margin-bottom: 0.5em; text-indent: 0; }}
h3 {{ font-family: var(--ff-heading); font-size: var(--fs-h3); font-weight: var(--fw-bold); margin-top: 0.9em; margin-bottom: 0.4em; text-indent: 0; }}
ul, ol {{ margin: var(--spacing-paragraph) 0; text-indent: 0; }}
li {{ font-family: var(--ff-body); font-size: var(--fs-body); text-indent: 0; margin: 0.2em 0; }}
table {{ border-collapse: collapse; width: 100%; margin: 0.8em 0; font-size: var(--fs-small); }}
th, td {{ border: 1px solid var(--color-border); padding: 5px 7px; text-align: left; vertical-align: top; font-family: var(--ff-body); }}
th {{ background: var(--color-bg); font-weight: var(--fw-bold); color: var(--color-text); }}
p.callout {{ border-left: 3px solid var(--color-primary); background: var(--color-bg); padding: 8px 10px; color: var(--color-muted); text-indent: 0; }}
pre.code-block {{ font-family: var(--ff-mono); font-size: var(--fs-small); background: var(--color-bg); border: 1px solid var(--color-border); padding: 10px; white-space: pre-wrap; text-indent: 0; margin: 0.8em 0; }}
code {{ font-family: var(--ff-mono); font-size: var(--fs-small); }}
.cover-title {{ font-family: var(--ff-heading); font-size: var(--fs-cover-title); font-weight: var(--fw-bold); color: var(--color-primary); text-align: center; text-indent: 0; margin-top: 4.5cm; line-height: 1.4; }}
.cover-subtitle {{ font-family: var(--ff-heading); font-size: var(--fs-h2); color: var(--color-muted); text-align: center; text-indent: 0; margin-top: 0.6em; }}
.cover-date {{ font-family: var(--ff-body); font-size: var(--fs-body); color: var(--color-muted); text-align: center; text-indent: 0; margin-top: 5cm; }}
.cover-meta {{ font-family: var(--ff-body); font-size: var(--fs-body); color: var(--color-muted); text-align: center; text-indent: 0; margin: 0.3em 0; }}
nav.doc-toc {{ text-indent: 0; }}
.toc-title {{ font-family: var(--ff-heading); font-size: var(--fs-h1); font-weight: var(--fw-bold); color: var(--color-primary); text-align: center; text-indent: 0; margin-bottom: 1em; }}
.toc-list, .toc-list ol, .toc-list ul {{ list-style: none; text-indent: 0; }}
.toc-list li {{ font-family: var(--ff-body); font-size: var(--fs-body); text-indent: 0; margin: 0.45em 0; }}
.toc-list li.toc-sub {{ font-size: var(--fs-small); color: var(--color-muted); margin-left: 1.5em; }}
</style>
</head>
<body>
<section role="cover">
  <p class="cover-title">{inline(title)}</p>
  <p class="cover-subtitle">网页前端技术综合大作业</p>
  <p class="cover-date">{esc(date_str)}</p>
  {cover_meta}
</section>
<section role="cover">
  {toc_html}
</section>
<section role="body" data-page-restart="1">
{body}
</section>
</body>
</html>'''


def main():
    src = Path(sys.argv[1])
    dst = Path(sys.argv[2])
    title = sys.argv[3]
    date_str = sys.argv[4] if len(sys.argv) > 4 else '2026-12'
    meta = sys.argv[5:] if len(sys.argv) > 5 else []
    text = src.read_text(encoding='utf-8')
    # 去掉开头的 # 文档标题行（封面已承载，不进正文/目录）
    text = re.sub(r'^\s*#\s+.+\n', '', text, count=1)
    body, toc = parse(text)
    html_out = build_html(title, '', meta, body, toc, date_str)
    dst.write_text(html_out, encoding='utf-8')
    print(f'OK {dst.name}: {len(toc)} 目录项, {len(html_out)} 字符')


if __name__ == '__main__':
    main()
