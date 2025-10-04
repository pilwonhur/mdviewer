document.addEventListener('DOMContentLoaded', () => {
    const markdownInput = document.getElementById('markdown-input');
    const preview = document.getElementById('preview');
    const clearButton = document.getElementById('clear-button');
    const loadSampleButton = document.getElementById('load-sample-button');
    const copyHtmlButton = document.getElementById('copy-html-button');
    const saveHtmlButton = document.getElementById('save-html-button');
    const loadFileButton = document.getElementById('load-file-button');
    const fileInput = document.getElementById('file-input');
    const inputContainer = document.querySelector('.input-container');
    const printPdfButton = document.getElementById('print-pdf-button');

    // Configure Marked to render code blocks with Highlight.js directly
    function renderCodeWithHighlight(code, infoString) {
        const language = (infoString || '').trim();
        try {
            // If Highlight.js is unavailable, return safely escaped code without highlighting
            if (typeof window === 'undefined' || typeof window.hljs === 'undefined') {
                const escapedNoHljs = code
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;');
                const langClassNoHljs = language ? ` language-${language}` : '';
                return `<pre><code class="${langClassNoHljs}">${escapedNoHljs}</code></pre>`;
            }

            if (language && hljs.getLanguage(language)) {
                const html = hljs.highlight(code, { language }).value;
                return `<pre><code class="hljs language-${language}">${html}</code></pre>`;
            }
            const auto = hljs.highlightAuto(code);
            const langClass = auto.language ? ` language-${auto.language}` : '';
            return `<pre><code class="hljs${langClass}">${auto.value}</code></pre>`;
        } catch (_e) {
            // Fallback: escape code without highlighting
            const escaped = code
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;');
            return `<pre><code>${escaped}</code></pre>`;
        }
    }

    marked.use({
        renderer: {
            // Marked v12 passes a token object: { text, lang }
            code(token) {
                const text = (token && typeof token.text === 'string') ? token.text : (typeof token === 'string' ? token : '');
                const lang = (token && typeof token.lang === 'string') ? token.lang : '';
                return renderCodeWithHighlight(text, lang);
            }
        }
    });

    marked.setOptions({
        breaks: true,
        gfm: true
    });

    // Sample markdown content
    const sampleMarkdown = `# Markdown Viewer Demo

## Basic Formatting

**Bold text** and *italic text* are supported.

## Emphasis Edge Cases

**BoldText** and *ItalicText* (no spaces after emphasis symbols)
**Bold**Text and *Italic*Text (emphasis followed by letters)
**허필원(pilwon)**입니다 (Korean with parentheses)
**Bold-text**here (English with hyphen)
**Bold.text**here (English with period)

## Test Cases

**허필원(pilwon)**입니다
**Bold**Text
**한글**입니다

## Emphasis Edge Cases

**BoldText** and *ItalicText* (no spaces after emphasis symbols)
**Bold**Text and *Italic*Text (emphasis followed by letters)
__BoldText__ and _ItalicText_ (underscore emphasis)
__Bold__Text and _Italic_Text (underscore emphasis followed by letters)
**Bold**123 and *Italic*456 (emphasis followed by numbers)

## Unicode Support

**굵은글씨**한글 and *기울임*한글 (Korean support)
**粗体**中文 and *斜体*中文 (Chinese support)
**太字**日本語 and *斜体*日本語 (Japanese support)

## Lists

### Unordered List
- Item 1
- Item 2
  - Nested item
- Item 3

### Ordered List
1. First item
2. Second item
3. Third item

## Links and Images

[Visit GitHub](https://github.com)

![Sample Image](https://via.placeholder.com/150)

## Code

Inline \`code\` is supported.

\`\`\`javascript
// Code block with syntax highlighting
function greet(name) {
    return \`Hello, \${name}!\`;
}
console.log(greet('World'));
\`\`\`

## Blockquotes

> This is a blockquote.
> It can span multiple lines.

## Tables

| Header 1 | Header 2 | Header 3 |
|----------|----------|----------|
| Cell 1   | Cell 2   | Cell 3   |
| Cell 4   | Cell 5   | Cell 6   |

## Horizontal Rule

---

## Task Lists

- [x] Completed task
- [ ] Incomplete task
`;

    // Store the last rendered HTML
    let currentHtml = '';

    // Preprocess markdown to handle block math ($$...$$)
    function preprocessBlockMath(md) {
        // Replace all $$...$$ blocks with <div class="math-block">...</div>
        return md.replace(/\n?\$\$([\s\S]+?)\$\$/g, function(match, math) {
            return `\n<div class="math-block">${math}</div>`;
        });
    }

    // Postprocess generated HTML to insert zero-width space after emphasis closing tags
    // when immediately followed by a non-space and not the start of another HTML tag.
    function postprocessEmphasisHtml(html) {
        try {
            // Insert \u200B (zero-width space) after </strong> or </em> when followed by a visible char
            // This avoids altering the visual layout while preventing delimiter run issues.
            return html
                // After closing tags → add ZWSP if immediately followed by non-space/non-tag
                .replace(/(<\/strong>)(?=[^\s<])/g, '$1\u200B')
                .replace(/(<\/b>)(?=[^\s<])/g, '$1\u200B')
                .replace(/(<\/em>)(?=[^\s<])/g, '$1\u200B')
                .replace(/(<\/i>)(?=[^\s<])/g, '$1\u200B')
                // Before opening tags → add ZWSP if immediately preceded by non-space and not '>'
                .replace(/([^\s>])(<strong>)/g, '$1\u200B$2')
                .replace(/([^\s>])(<b>)/g, '$1\u200B$2')
                .replace(/([^\s>])(<em>)/g, '$1\u200B$2')
                .replace(/([^\s>])(<i>)/g, '$1\u200B$2');
        } catch (_e) {
            return html;
        }
    }

    // Preprocess markdown to help parsers close emphasis when the last char inside
    // is punctuation and the text after the closing marker starts immediately.
    // Example problematic: "**허필원 (Pilwon Hur)**입니다" → insert ZWSP before the closing **
    function preprocessEmphasisClosers(md) {
        try {
            // Insert \u200B AFTER closing markers when previous char is punctuation
            // and the next char after the marker is a letter/number.
            // This helps the parser close emphasis without altering visible layout.
            // Bold **
            md = md.replace(/(\p{P})(\*\*)(?=[\p{L}\p{N}])/gu, '$1$2\u200B');
            // Italic *
            md = md.replace(/(\p{P})(\*)(?=[\p{L}\p{N}])/gu, '$1$2\u200B');
            // Bold __
            md = md.replace(/(\p{P})(__)(?=[\p{L}\p{N}])/gu, '$1$2\u200B');
            // Italic _
            md = md.replace(/(\p{P})(_)(?=[\p{L}\p{N}])/gu, '$1$2\u200B');
            return md;
        } catch (_e) {
            return md;
        }
    }


    // Function to render markdown
    function renderMarkdown() {
        try {
            let markdownText = markdownInput.value;
            markdownText = preprocessEmphasisClosers(markdownText);
            markdownText = preprocessBlockMath(markdownText);
            currentHtml = marked.parse(markdownText);
            currentHtml = postprocessEmphasisHtml(currentHtml);
            preview.innerHTML = currentHtml;
            
            // Apply syntax highlighting only if library is available and not already highlighted
            if (window.hljs && typeof hljs.highlightElement === 'function') {
                document.querySelectorAll('#preview pre code').forEach((block) => {
                    if (block.childElementCount === 0) {
                        hljs.highlightElement(block);
                    }
                });
            }

            // Render block math
            if (window.katex) {
                document.querySelectorAll('.math-block').forEach(el => {
                    try {
                        katex.render(el.textContent, el, {displayMode: true});
                    } catch (e) {
                        el.innerHTML = `<span style='color:red'>${e.message}</span>`;
                    }
                });
            }
            // Render inline math
            if (window.renderMathInElement) {
                renderMathInElement(preview, {
                    delimiters: [
                        {left: '$', right: '$', display: false}
                    ]
                });
            }
        } catch (error) {
            preview.innerHTML = `<div class=\"error\">Error rendering markdown: ${error.message}</div>`;
        }
    }

    // Utility: Detect if markdown contains LaTeX
    function containsLatex(md) {
        return /\$\$[\s\S]+?\$\$|\$[^\$]+\$/m.test(md);
    }

    // Function to copy HTML to clipboard
    function copyHtmlToClipboard() {
        try {
            // Get the current HTML from the preview
            const htmlToCopy = currentHtml;
            
            // Copy to clipboard
            navigator.clipboard.writeText(htmlToCopy)
                .then(() => {
                    // Visual feedback for successful copy
                    const originalText = copyHtmlButton.textContent;
                    copyHtmlButton.textContent = 'Copied!';
                    copyHtmlButton.classList.add('success');
                    
                    // Reset button text after a delay
                    setTimeout(() => {
                        copyHtmlButton.textContent = originalText;
                        copyHtmlButton.classList.remove('success');
                    }, 2000);
                })
                .catch(err => {
                    console.error('Failed to copy HTML: ', err);
                    alert('Failed to copy HTML to clipboard');
                });
        } catch (error) {
            console.error('Copy to clipboard error:', error);
            alert('Failed to copy HTML to clipboard');
        }
    }

    // Function to save HTML as a file
    function saveHtmlAsFile() {
        try {
            const markdownText = markdownInput.value;
            const hasLatex = containsLatex(markdownText);
            let exportHtml = currentHtml;
            let htmlDocument = '';

            if (hasLatex) {
                // Self-contained export (all JS/CSS inlined)
                // --- BEGIN: Inlined library code placeholders ---
                // You should replace the comments below with the actual minified code from the libraries
                const katexCSS = `/* KATEX_CSS */`;
                const highlightCSS = `/* HIGHLIGHT_CSS */`;
                const customCSS = `/* CUSTOM_CSS */`;
                const markedJS = `/* MARKED_JS */`;
                const highlightJS = `/* HIGHLIGHT_JS */`;
                const katexJS = `/* KATEX_JS */`;
                const autoRenderJS = `/* KATEX_AUTORENDER_JS */`;
                // --- END: Inlined library code placeholders ---
                htmlDocument = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Markdown Export</title>
    <style>${katexCSS}\n${highlightCSS}\n${customCSS}</style>
</head>
<body>
    <div id="content">
        ${exportHtml}
    </div>
    <script>${markedJS}\n${highlightJS}\n${katexJS}\n${autoRenderJS}
    // Render block math
    document.querySelectorAll('.math-block').forEach(function(el) {
        try { katex.render(el.textContent, el, {displayMode: true}); } catch (e) { el.innerHTML = '<span style="color:red">' + e.message + '</span>'; }
    });
    // Render inline math
    if (window.renderMathInElement) {
        renderMathInElement(document.getElementById('content'), {
            delimiters: [ {left: '$', right: '$', display: false} ]
        });
    }
    // Highlight code
    document.querySelectorAll('pre code').forEach(function(block) { hljs.highlightElement(block); });
    </script>
</body>
</html>`;
            } else {
                // Lean export (CDN links)
                htmlDocument = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Markdown Export</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/highlight.js@11.7.0/styles/github.min.css">
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px; }
        pre { background-color: #f6f8fa; border-radius: 3px; padding: 16px; overflow: auto; }
        code { font-family: 'Courier New', Courier, monospace; background-color: #f6f8fa; padding: 0.2em 0.4em; border-radius: 3px; }
        pre code { background-color: transparent; padding: 0; }
        blockquote { border-left: 4px solid #ddd; padding-left: 16px; margin-left: 0; color: #555; }
        img { max-width: 100%; }
        table { border-collapse: collapse; width: 100%; }
        table, th, td { border: 1px solid #ddd; }
        th, td { padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
    </style>
</head>
<body>
    <div id="content">
        ${exportHtml}
    </div>
    <script src="https://cdn.jsdelivr.net/npm/highlight.js@11.7.0/highlight.min.js"></script>
    <script>
        document.querySelectorAll('pre code').forEach(function(block) { hljs.highlightElement(block); });
    </script>
</body>
</html>`;
            }

            // Create blob from HTML content
            const blob = new Blob([htmlDocument], { type: 'text/html' });
            // Create a URL for the blob
            const url = URL.createObjectURL(blob);
            // Create a temporary link element
            const a = document.createElement('a');
            a.href = url;
            // Generate filename - either based on first heading or default name
            let filename = 'markdown-export.html';
            const firstHeadingMatch = exportHtml.match(/<h1[^>]*>(.*?)<\/h1>/i);
            if (firstHeadingMatch && firstHeadingMatch[1]) {
                const title = firstHeadingMatch[1]
                    .replace(/<[^>]*>/g, '')
                    .trim()
                    .replace(/[^\w\s-]/g, '')
                    .replace(/\s+/g, '-')
                    .toLowerCase();
                if (title) {
                    filename = `${title}.html`;
                }
            }
            a.download = filename;
            // Trigger the download
            document.body.appendChild(a);
            a.click();
            // Clean up
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            // Visual feedback
            const originalText = saveHtmlButton.textContent;
            saveHtmlButton.textContent = 'Saved!';
            saveHtmlButton.classList.add('success');
            setTimeout(() => {
                saveHtmlButton.textContent = originalText;
                saveHtmlButton.classList.remove('success');
            }, 2000);
        } catch (error) {
            console.error('Save HTML file error:', error);
            alert('Failed to save HTML file');
        }
    }

    // Function to load a markdown file
    function loadMarkdownFile(file) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const fileContent = e.target.result;
            markdownInput.value = fileContent;
            renderMarkdown();
            
            // Save to localStorage
            localStorage.setItem('markdownContent', fileContent);
            
            // Visual feedback
            const originalText = loadFileButton.textContent;
            loadFileButton.textContent = 'File Loaded!';
            loadFileButton.classList.add('success');
            
            // Reset button text after delay
            setTimeout(() => {
                loadFileButton.textContent = originalText;
                loadFileButton.classList.remove('success');
            }, 2000);
        };
        
        reader.onerror = function() {
            console.error('Error reading file');
            alert('Error reading the file.');
        };
        
        reader.readAsText(file);
    }

    // Set up drag and drop for the markdown input area
    function setupDragAndDrop() {
        // Prevent default drag behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            inputContainer.addEventListener(eventName, preventDefaults, false);
            document.body.addEventListener(eventName, preventDefaults, false);
        });
        
        // Highlight drop area when item is dragged over it
        ['dragenter', 'dragover'].forEach(eventName => {
            inputContainer.addEventListener(eventName, highlight, false);
        });
        
        ['dragleave', 'drop'].forEach(eventName => {
            inputContainer.addEventListener(eventName, unhighlight, false);
        });
        
        // Handle dropped files
        inputContainer.addEventListener('drop', handleDrop, false);
        
        function preventDefaults(e) {
            e.preventDefault();
            e.stopPropagation();
        }
        
        function highlight() {
            inputContainer.classList.add('highlight');
        }
        
        function unhighlight() {
            inputContainer.classList.remove('highlight');
        }
        
        function handleDrop(e) {
            const dt = e.dataTransfer;
            const files = dt.files;
            
            if (files.length) {
                const file = files[0];
                // Check if it's a markdown file by extension
                const fileExtension = file.name.split('.').pop().toLowerCase();
                if (['md', 'markdown', 'txt'].includes(fileExtension)) {
                    loadMarkdownFile(file);
                } else {
                    alert('Please drop a markdown file (.md, .markdown, or .txt)');
                }
            }
        }
    }
    
    // Initialize drag and drop
    setupDragAndDrop();

    // Event listeners
    markdownInput.addEventListener('input', renderMarkdown);
    
    clearButton.addEventListener('click', () => {
        markdownInput.value = '';
        preview.innerHTML = '';
        currentHtml = '';
    });
    
    loadSampleButton.addEventListener('click', () => {
        markdownInput.value = sampleMarkdown;
        renderMarkdown();
    });
    
    copyHtmlButton.addEventListener('click', copyHtmlToClipboard);
    
    saveHtmlButton.addEventListener('click', saveHtmlAsFile);
    
    // Load file button click event
    loadFileButton.addEventListener('click', () => {
        fileInput.click();
    });
    
    // File input change event
    fileInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            loadMarkdownFile(file);
        }
        // Reset file input so the same file can be loaded again if needed
        fileInput.value = '';
    });

    // Check for saved content in localStorage
    const savedMarkdown = localStorage.getItem('markdownContent');
    if (savedMarkdown) {
        markdownInput.value = savedMarkdown;
        renderMarkdown();
    }

    // Save content to localStorage when input changes
    markdownInput.addEventListener('input', () => {
        localStorage.setItem('markdownContent', markdownInput.value);
    });

    printPdfButton.addEventListener('click', () => {
        window.print();
    });
}); 